import requests
from dataclasses import dataclass
from typing import List, Optional
from datetime import datetime

# Define data classes
@dataclass
class SubmittedService:
    procedureCode: str
    procedureDescription: Optional[str]
    serviceDate: str
    diagnosisPointer: str
    modifiers: List[str]

@dataclass
class DemographicInfo:
    patientName: str
    guarantorName: Optional[str]
    relationshipToGuarantor: str
    patientId: Optional[str]
    insuredId: Optional[str]
    groupId: Optional[str]
    guarantorAddress: Optional[str]
    patientDOB: str
    patientAddress: Optional[str]
    patientGender: Optional[str]

@dataclass
class SubmittedClaimInfo:
    claimId: str
    serviceDate: str
    chargeAmount: float
    services: List[SubmittedService]
    diagnoses: List[str]
    priorAuth: str
    referralNumber: str

@dataclass
class ProviderInfo:
    taxId: str
    renderingNPI: str
    billingAddress: str
    billingNPI: str
    referringNPI: Optional[str]
    renderingName: Optional[str]
    referringName: Optional[str]

@dataclass
class PayerInfo:
    payerName: str
    payerId: str
    payerType: str
    payerAddress: str

@dataclass
class SubmittedClaim:
    demographicInfo: DemographicInfo
    claimInfo: SubmittedClaimInfo
    providerInfo: ProviderInfo
    payerInfo: PayerInfo

# Function to parse JSON response into a SubmittedClaim object
def parse_submitted_claim(claim_data):
    subscriber_info = claim_data['subscriber']
    guarantor = subscriber_info['person']
    patient_info = claim_data.get("patient", subscriber_info)
    patient = patient_info["person"]
    diagnoses_map = {index + 1: diag['code'] for index, diag in enumerate(claim_data['diags'])}


    # Get address details safely
    address = guarantor.get('address', {})
    guarantor_address = f"{address.get('line', '')}, {address.get('city', '')}, {address.get('stateCode', '')} {address.get('zipCode', '')}".strip(', ')
    patientAddressInfo = patient.get('address', {})
    patient_address = f"{patientAddressInfo.get('line', '')}, {patientAddressInfo.get('city', '')}, {patientAddressInfo.get('stateCode', '')} {patientAddressInfo.get('zipCode', '')}".strip(', ')


    demographic_info = DemographicInfo (
        patientName = f"{patient.get('firstName', '')} {patient.get('lastNameOrOrgName', '')}",
        guarantorName = f"{guarantor.get('firstName', '')} {guarantor.get('lastNameOrOrgName', '')}",
        relationshipToGuarantor = patient_info.get('relationshipType', 'SELF'),
        patientId = guarantor.get('identifier'),
        groupId = subscriber_info.get('groupOrPolicyNumber'),
        guarantorAddress = guarantor_address,
        insuredId = patient_info.get('identifier', ''),
        patientDOB = datetime.strptime(patient.get('birthDate', '1970-01-01'), "%Y-%m-%d").strftime("%m/%d/%Y"),
        patientAddress=patient_address,        
        patientGender = patient.get('gender')
    )

    services = [
        SubmittedService(
            procedureCode=service['procedure']['code'],
            procedureDescription=service['procedure'].get('desc'),
            serviceDate=datetime.strptime(service['serviceDateFrom'], "%Y-%m-%d").strftime("%m/%d/%Y"),
            modifiers=[mod['code'] for mod in service['procedure'].get('modifiers', [])],
            diagnosisPointer=[diagnoses_map[pointer] for pointer in service.get('diagPointers', []) if pointer in diagnoses_map]
        ) for service in claim_data['serviceLines']
    ]

    claim_info = SubmittedClaimInfo(
        claimId=claim_data['patientControlNumber'],
        serviceDate=(datetime.strptime(claim_data['serviceDateFrom'], "%Y-%m-%d").strftime("%m/%d/%Y")),
        chargeAmount=claim_data['chargeAmount'],
        services=services,
        diagnoses=[diag['code'] for diag in claim_data['diags']],
        priorAuth=claim_data.get('priorAuthorizationNumber', ''),
        referralNumber=claim_data.get('referralNumber', '')
    )

    rendering_provider = next((p for p in claim_data['providers'] if p['entityRole'] == 'RENDERING'), {})
    referring_provider = next((p for p in claim_data['providers'] if p['entityRole'] == 'REFERRING'), {})
    billing_provider = claim_data['billingProvider']

    provider_info = ProviderInfo (
        taxId=billing_provider['taxId'],
        renderingNPI=rendering_provider.get('identifier', ''),
        billingAddress=f"{billing_provider['address']['line']}, {billing_provider['address']['city']}, {billing_provider['address']['stateCode']} {billing_provider['address']['zipCode']}",
        billingNPI=billing_provider['identifier'],
        referringNPI=referring_provider.get('identifier'),
        renderingName=rendering_provider.get('lastNameOrOrgName'),
        referringName=referring_provider.get('lastNameOrOrgName')
    )

    payer = subscriber_info['payer']
    payer_info = PayerInfo(
        payerName=payer['lastNameOrOrgName'],
        payerId=payer["identifier"],
        payerType = subscriber_info["payerResponsibilitySequence"],
        payerAddress=f"{payer['address']['line']}, {payer['address']['city']}, {payer['address']['stateCode']} {payer['address']['zipCode']}"
    )

    submitted_claim = SubmittedClaim(
        demographicInfo=demographic_info,
        claimInfo=claim_info,
        providerInfo=provider_info,
        payerInfo=payer_info
    )

    return submitted_claim


# Main function to send file, parse response, and create objects
def getJSON():
    url = 'http://localhost:5080/clinsight/api/edi/json'
    file_to_parse = "../claims/skyler-musseau.txt"

    with open(file_to_parse) as f:
        data = f.read()

    response = requests.post(url, data=data)
    
    if response.status_code == 200:
        json_data = response.json()
        submitted_claims = [parse_submitted_claim(claim) for claim in json_data]
        print(submitted_claims[7])
        return submitted_claims
    else:
        print(f"Error: {response.status_code} - {response.text}")

# Run the script
if __name__ == "__main__":
    getJSON()
