import { denialCodesMap, outpatientRemarkMappings } from "@/constants/mappings"
import { Claim, Service, DenialGroup, SubmittedClaim, Tasks } from "@/constants/types";

export const DenialGroups: DenialGroup[] = [
  // {
  //   id: "1",
  //   denialReason: "Patient Coverage",
  //   insuranceName: "Northern California Medicare",
  //   carc: "109",
  //   carcDescription: denialCodesMap['109' as keyof typeof denialCodesMap],
  //   rarc: "N130",
  //   rarcDescription: outpatientRemarkMappings['N130' as keyof typeof outpatientRemarkMappings],
  //   denials: "N/A",
  //   totalCharges: "$1,216.45",
  //   details: {
  //     carc: denialCodesMap['109' as keyof typeof denialCodesMap],
  //     rarc: outpatientRemarkMappings['N130' as keyof typeof outpatientRemarkMappings],
  //     claims: [
  //       {
  //         claim_id: "C12345",
  //         status: 1,
  //         payer_name: "Northern California Medicare",
  //         transaction_date: 20241020,
  //         billedAmount: 600.00,
  //         paidAmount: 0,
  //         totalAdjustment: 150.00,
  //         patientResponsibility: 50.00,
  //         linker: "linker123",
  //         serviceDate: 20241015,
  //         patient_name: "John Doe",
  //         services: [
  //           {
  //             procedureCode: "99213",
  //             billedAmount: 300.00,
  //             serviceDate: 20240903,
  //             paidAmount: 225.00,
  //             totalAdjustment: 75.00,
  //             deductible: 25.00,
  //             copay: 15.00,
  //             coinsurance: 35.00,
  //             adjustments: [{ type: "CO", amount: 25 }],
  //             remarks: [{ code: "N130", description: "Remark code description" }],
  //             modifiers: ["25"]
  //           },
  //           {
  //             procedureCode: "99354",
  //             billedAmount: 300.00,
  //             serviceDate: 20240902,
  //             paidAmount: 225.00,
  //             totalAdjustment: 75.00,
  //             deductible: 25.00,
  //             copay: 15.00,
  //             coinsurance: 35.00,
  //             adjustments: [{ type: "CO", amount: 25 }],
  //             remarks: [{ code: "N130", description: "Remark code description" }],
  //             modifiers: ["25"]
  //           }
  //         ]
  //       },
  //       {
  //         claim_id: "C12346",
  //         status: 1,
  //         payer_name: "Northern California Medicare",
  //         transaction_date: 20241021,
  //         billedAmount: 616.45,
  //         paidAmount: 464.00,
  //         totalAdjustment: 152.45,
  //         patientResponsibility: 52.00,
  //         linker: "linker124",
  //         serviceDate: 20241016,
  //         patient_name: "Jane Doe",
  //         services: [
  //           {
  //             procedureCode: "99214",
  //             billedAmount: 308.23,
  //             serviceDate: 20240904,
  //             paidAmount: 232.00,
  //             totalAdjustment: 76.23,
  //             deductible: 26.00,
  //             copay: 16.00,
  //             coinsurance: 34.23,
  //             adjustments: [{ type: "CO", amount: 26 }],
  //             remarks: [{ code: "N130", description: "Remark code description" }],
  //             modifiers: ["25"]
  //           },
  //           {
  //             procedureCode: "99355",
  //             billedAmount: 308.22,
  //             serviceDate: 20240905,
  //             paidAmount: 232.00,
  //             totalAdjustment: 76.22,
  //             deductible: 26.00,
  //             copay: 16.00,
  //             coinsurance: 34.22,
  //             adjustments: [{ type: "CO", amount: 26 }],
  //             remarks: [{ code: "N130", description: "Remark code description" }],
  //             modifiers: ["25"]
  //           }
  //         ]
  //       }
  //     ],
  //     actionItems: [
  //       "Contact patient to update insurance information.",
  //       "Submit appeal to payer for incorrect coverage denial."
  //     ]
  //   },
  //   status: "pending"
  // },
  // {
  //   id: "2",
  //   denialReason: "Coding",
  //   insuranceName: "Anthem Blue Cross California",
  //   carc: "146",
  //   carcDescription: denialCodesMap['146' as keyof typeof denialCodesMap],
  //   rarc: "M76",
  //   rarcDescription: outpatientRemarkMappings['M76' as keyof typeof outpatientRemarkMappings],
  //   denials: "N/A",
  //   totalCharges: "$1,643.34",
  //   details: {
  //     carc: denialCodesMap['146' as keyof typeof denialCodesMap],
  //     rarc: outpatientRemarkMappings['M76' as keyof typeof outpatientRemarkMappings],
  //     claims: [
  //       {
  //         claim_id: "C23456",
  //         status: 2,
  //         payer_name: "Anthem Blue Cross California",
  //         transaction_date: 20241022,
  //         billedAmount: 821.67,
  //         paidAmount: 700.00,
  //         totalAdjustment: 121.67,
  //         patientResponsibility: 80.00,
  //         linker: "linker456",
  //         serviceDate: 20231017,
  //         patient_name: "Jane Smith",
  //         services: [
  //           {
  //             procedureCode: "99214",
  //             billedAmount: 410.83,
  //             paidAmount: 350.00,
  //             serviceDate: 202401001,
  //             totalAdjustment: 60.83,
  //             deductible: 30.00,
  //             copay: 10.00,
  //             coinsurance: 20.83,
  //             adjustments: [{ type: "CO", amount: 30 }],
  //             remarks: [{ code: "M76", description: "Procedure code related remark" }],
  //             modifiers: ["25"]
  //           },
  //           {
  //             procedureCode: "99355",
  //             billedAmount: 410.83,
  //             paidAmount: 350.00,
  //             serviceDate: 202401001,
  //             totalAdjustment: 60.83,
  //             deductible: 30.00,
  //             copay: 10.00,
  //             coinsurance: 20.83,
  //             adjustments: [{ type: "CO", amount: 30 }],
  //             remarks: [{ code: "M76", description: "Procedure code related remark" }],
  //             modifiers: ["25"]
  //           }
  //         ]
  //       },
  //       {
  //         claim_id: "C23457",
  //         status: 2,
  //         payer_name: "Anthem Blue Cross California",
  //         transaction_date: 20241022,
  //         billedAmount: 821.67,
  //         paidAmount: 700.00,
  //         totalAdjustment: 121.67,
  //         patientResponsibility: 80.00,
  //         linker: "linker457",
  //         serviceDate: 20241017,
  //         patient_name: "Jane Smith",
  //         services: [
  //           {
  //             procedureCode: "99213",
  //             billedAmount: 410.83,
  //             paidAmount: 350.00,
  //             serviceDate: 202401001,
  //             totalAdjustment: 60.83,
  //             deductible: 30.00,
  //             copay: 10.00,
  //             coinsurance: 20.83,
  //             adjustments: [{ type: "CO", amount: 30 }],
  //             remarks: [{ code: "M76", description: "Procedure code related remark" }],
  //             modifiers: ["25"]
  //           },
  //           {
  //             procedureCode: "99356",
  //             billedAmount: 410.83,
  //             paidAmount: 350.00,
  //             serviceDate: 202401001,
  //             totalAdjustment: 60.83,
  //             deductible: 30.00,
  //             copay: 10.00,
  //             coinsurance: 20.83,
  //             adjustments: [{ type: "CO", amount: 30 }],
  //             remarks: [{ code: "M76", description: "Procedure code related remark" }],
  //             modifiers: ["25"]
  //           }
  //         ]
  //       }
  //     ],
  //     actionItems: [
  //       "Verify coding accuracy and resubmit with corrected codes.",
  //       "Follow up with payer for explanation of denial reasoning."
  //     ]
  //   },
  //   status: "waiting"
  // },  
  // {
  //   id: "3",
  //   denialReason: "Coding",
  //   insuranceName: "Aetna - PPO",
  //   carc: "16",
  //   carcDescription: denialCodesMap['16' as keyof typeof denialCodesMap],
  //   rarc: "M51",
  //   rarcDescription: outpatientRemarkMappings['M51' as keyof typeof outpatientRemarkMappings],
  //   denials: "N/A",
  //   totalCharges: "$623.30",
  //   details: {
  //     carc: denialCodesMap['16' as keyof typeof denialCodesMap],
  //     rarc: outpatientRemarkMappings['M51' as keyof typeof outpatientRemarkMappings],
  //     claims: [
  //       {
  //         claim_id: "C34567",
  //         status: 3,
  //         payer_name: "Aetna - PPO",
  //         transaction_date: 20241023,
  //         billedAmount: 623.30,
  //         paidAmount: 500.00,
  //         totalAdjustment: 123.30,
  //         patientResponsibility: 60.00,
  //         linker: "linker789",
  //         serviceDate: 20241018,
  //         patient_name: "John Lee",
  //         services: [
  //           {
  //             procedureCode: "99215",
  //             billedAmount: 311.65,
  //             paidAmount: 250.00,
  //             serviceDate: 20240925,
  //             totalAdjustment: 61.65,
  //             deductible: 30.00,
  //             copay: 10.00,
  //             coinsurance: 21.65,
  //             adjustments: [{ type: "CO", amount: 30 }],
  //             remarks: [{ code: "M51", description: "Procedure code related remark" }],
  //             modifiers: ["25"]
  //           },
  //           {
  //             procedureCode: "99356",
  //             billedAmount: 311.65,
  //             paidAmount: 250.00,
  //             serviceDate: 20240925,
  //             totalAdjustment: 61.65,
  //             deductible: 30.00,
  //             copay: 10.00,
  //             coinsurance: 21.65,
  //             adjustments: [{ type: "CO", amount: 30 }],
  //             remarks: [{ code: "M51", description: "Procedure code related remark" }],
  //             modifiers: ["25"]
  //           }
  //         ]
  //       }
  //     ],
  //     actionItems: [
  //       "Review coding guidelines and submit appeal if necessary.",
  //       "Request further clarification from the payer."
  //     ]
  //   },
  //   status: "pending"
  // },
  // {
  //   id: "4",
  //   denialReason: "Patient Coverage",
  //   insuranceName: "Anthem Blue Cross California",
  //   carc: "27",
  //   carcDescription: denialCodesMap['27' as keyof typeof denialCodesMap],
  //   rarc: "N650",
  //   rarcDescription: outpatientRemarkMappings['N650' as keyof typeof outpatientRemarkMappings],
  //   denials: "N/A",
  //   totalCharges: "$819.45",
  //   details: {
  //     carc: denialCodesMap['27' as keyof typeof denialCodesMap],
  //     rarc: outpatientRemarkMappings['N650' as keyof typeof outpatientRemarkMappings],
  //     claims: [
  //       {
  //         claim_id: "C45678",
  //         status: 1,
  //         payer_name: "Anthem Blue Cross California",
  //         transaction_date: 20241019,
  //         billedAmount: 819.45,
  //         paidAmount: 650.00,
  //         totalAdjustment: 169.45,
  //         patientResponsibility: 70.00,
  //         linker: "linker101",
  //         serviceDate: 20241016,
  //         patient_name: "Emily Wong",
  //         services: [
  //           {
  //             procedureCode: "99385",
  //             billedAmount: 409.73,
  //             paidAmount: 325.00,
  //             serviceDate: 20240925,
  //             totalAdjustment: 84.73,
  //             deductible: 40.00,
  //             copay: 15.00,
  //             coinsurance: 29.73,
  //             adjustments: [{ type: "PR", amount: 40 }],
  //             remarks: [{ code: "N650", description: "Coverage denial related remark" }],
  //             modifiers: ["25"]
  //           },
  //           {
  //             procedureCode: "99386",
  //             billedAmount: 409.72,
  //             paidAmount: 325.00,
  //             serviceDate: 20240925,
  //             totalAdjustment: 84.72,
  //             deductible: 40.00,
  //             copay: 15.00,
  //             coinsurance: 29.72,
  //             adjustments: [{ type: "PR", amount: 40 }],
  //             remarks: [{ code: "N650", description: "Coverage denial related remark" }],
  //             modifiers: ["25"]
  //           }
  //         ]
  //       }
  //     ],
  //     actionItems: [
  //       "Verify patient's insurance coverage and resubmit with corrections.",
  //       "Reach out to patient for updated coverage details."
  //     ]
  //   },
  //   status: "waiting"
  // },
  // {
  //   id: "5",
  //   denialReason: "Coding",
  //   insuranceName: "United Healthcare",
  //   carc: "119",
  //   carcDescription: denialCodesMap['119' as keyof typeof denialCodesMap],
  //   rarc: "MA13",
  //   rarcDescription: outpatientRemarkMappings['MA13' as keyof typeof outpatientRemarkMappings],
  //   denials: "N/A",
  //   totalCharges: "$502.75",
  //   details: {
  //     carc: denialCodesMap['119' as keyof typeof denialCodesMap],
  //     rarc: outpatientRemarkMappings['MA13' as keyof typeof outpatientRemarkMappings],
  //     claims: [
  //       {
  //         claim_id: "C56789",
  //         status: 1,
  //         payer_name: "United Healthcare",
  //         transaction_date: 20241018,
  //         billedAmount: 502.75,
  //         paidAmount: 400.00,
  //         totalAdjustment: 102.75,
  //         patientResponsibility: 50.00,
  //         linker: "linker102",
  //         serviceDate: 20241015,
  //         patient_name: "Sarah King",
  //         services: [
  //           {
  //             procedureCode: "99212",
  //             billedAmount: 251.38,
  //             paidAmount: 200.00,
  //             serviceDate: 20240921,
  //             totalAdjustment: 51.38,
  //             deductible: 25.00,
  //             copay: 10.00,
  //             coinsurance: 16.38,
  //             adjustments: [{ type: "CO", amount: 25 }],
  //             remarks: [{ code: "MA13", description: "Coding denial remark" }],
  //             modifiers: ["25"]
  //           },
  //           {
  //             procedureCode: "99213",
  //             billedAmount: 251.37,
  //             paidAmount: 200.00,
  //             serviceDate: 20240921,
  //             totalAdjustment: 51.37,
  //             deductible: 25.00,
  //             copay: 10.00,
  //             coinsurance: 16.37,
  //             adjustments: [{ type: "CO", amount: 25 }],
  //             remarks: [{ code: "MA13", description: "Coding denial remark" }],
  //             modifiers: ["25"]
  //           }
  //         ]
  //       }
  //     ],
  //     actionItems: [
  //       "Correct coding and resubmit claim.",
  //       "Verify coding guidelines."
  //     ]
  //   },
  //   status: "waiting"
  // },
  // {
  //   id: "6",
  //   denialReason: "Duplicate",
  //   insuranceName: "Medicaid of California",
  //   carc: "18",
  //   carcDescription: denialCodesMap['18' as keyof typeof denialCodesMap],
  //   rarc: "",
  //   rarcDescription: "",
  //   denials: "N/A",
  //   totalCharges: "$320.00",
  //   details: {
  //     carc: denialCodesMap['18' as keyof typeof denialCodesMap],
  //     rarc: "N/A",
  //     claims: [
  //       {
  //         claim_id: "C67890",
  //         status: 4,
  //         payer_name: "Medicaid of California",
  //         transaction_date: 20241020,
  //         billedAmount: 320.00,
  //         paidAmount: 250.00,
  //         totalAdjustment: 70.00,
  //         patientResponsibility: 50.00,
  //         linker: "linker103",
  //         serviceDate: 20241016,
  //         patient_name: "David Park",
  //         services: [
  //           {
  //             procedureCode: "99214",
  //             serviceDate: 20240902,
  //             billedAmount: 320.00,
  //             paidAmount: 250.00,
  //             totalAdjustment: 70.00,
  //             deductible: 25.00,
  //             copay: 10.00,
  //             coinsurance: 35.00,
  //             adjustments: [{ type: "CO", amount: 25 }],
  //             remarks: [],
  //             modifiers: ["25"]
  //           }
  //         ]
  //       }
  //     ],
  //     actionItems: [
  //       "Verify duplicate claim and take corrective action.",
  //       "Follow up with Medicaid for resolution."
  //     ]
  //   },
  //   status: "waiting"
  // },
  {
    id: "1",
    denialReason: "Missing supporting information",
    denialReasonDetails: "Payer was called and it was determined that a detailed progress note is needed from the date of service to substantiate the level of care.",
    responsibility: "Willow",
    insuranceName: "Anthem",
    carc: "16",
    carcDescription: denialCodesMap['16' as keyof typeof denialCodesMap],
    rarc: "",
    rarcDescription: "",
    denials: "N/A",
    totalCharges: "$670.00",
    details: {
      carc: denialCodesMap['140' as keyof typeof denialCodesMap],
      rarc: "",
      claims: [
        {
          claim_id: "290015",
          status: 2,
          payer_name: "Anthem",
          transaction_date: 20241019,
          billedAmount: 670.00,
          paidAmount: 0,
          totalAdjustment: 670.00,
          patientResponsibility: 0,
          linker: "linker104",
          serviceDate: 20241016,
          patient_name: "Lisa Chang",
          services: [
            {
              procedureCode: "99215",
              billedAmount: 250.00,
              paidAmount: 0,
              totalAdjustment: 250.00,
              deductible: 0,
              copay: 0,
              coinsurance: 0,
              adjustments: [{ group_code: "CO", reason_code: "16", adjustment_amount: 50 }],
              remarks: [],
              modifiers: ["25"]
            },
            {
              procedureCode: "93306",
              billedAmount: 320.00,
              paidAmount: 0,
              totalAdjustment: 320.00,
              deductible: 0,
              copay: 0,
              coinsurance: 0,
              adjustments: [{ group_code: "CO", reason_code: "16", adjustment_amount: 50 }],
              remarks: [],
              modifiers: []
            },
            {
              procedureCode: "93000",
              billedAmount: 100.00,
              paidAmount: 0,
              totalAdjustment: 100.00,
              deductible: 0,
              copay: 0,
              coinsurance: 0,
              adjustments: [{ group_code: "CO", reason_code: "16", adjustment_amount: 50 }],
              remarks: [],
              modifiers: ["59"]
            }
          ]
        }
      ],
    },
    status: "waiting"
  },
  {
    id: "7",
    denialReason: "Demographic Information",
    responsibility: "Willow",
    insuranceName: "Alameda Alliance for Health",
    carc: "140",
    carcDescription: denialCodesMap['140' as keyof typeof denialCodesMap],
    rarc: "",
    rarcDescription: "",
    denials: "N/A",
    totalCharges: "$804.86",
    details: {
      carc: denialCodesMap['140' as keyof typeof denialCodesMap],
      rarc: "",
      claims: [
        {
          claim_id: "C78901",
          status: 2,
          payer_name: "Alameda Alliance for Health",
          transaction_date: 20241019,
          billedAmount: 804.86,
          paidAmount: 0,
          totalAdjustment: 804.86,
          patientResponsibility: 0,
          linker: "linker104",
          serviceDate: 20241016,
          patient_name: "Lisa Chang",
          services: [
            {
              procedureCode: "99215",
              billedAmount: 250.00,
              paidAmount: 0,
              totalAdjustment: 250.00,
              deductible: 0,
              copay: 0,
              coinsurance: 0,
              adjustments: [{ group_code: "CO", reason_code: "140", adjustment_amount: 50 }],
              remarks: [],
              modifiers: ["25"]
            },
            {
              procedureCode: "99354",
              billedAmount: 554.86,
              paidAmount: 0,
              totalAdjustment: 554.86,
              deductible: 0,
              copay: 0,
              coinsurance: 0,
              adjustments: [{ group_code: "CO", reason_code: "140", adjustment_amount: 50 }],
              remarks: [],
              modifiers: ["25"]
            }
          ]
        }
      ],
    },
    status: "waiting"
  },
  {
    id: "DG1",
    denialReason: "Mismatch in demographic information",
    responsibility: "Provider",
    insuranceName: "Alameda Alliance For Health",
    carc: "16",
    carcDescription: "Claim/service lacks information which is needed for adjudication.",
    rarc: "N290",
    rarcDescription: "Missing/invalid insured ID or patient name.",
    denials: "1",
    totalCharges: "$585.00",
    details: {
      carc: "16",
      rarc: "N290",
      claims: [
        {
          claim_id: "029364",
          status: 4, // Denied status
          payer_name: "Alameda Alliance For Health",
          transaction_date: 20240808,
          billedAmount: 585,
          paidAmount: 0,
          totalAdjustment: 585,
          patientResponsibility: 0,
          linker: "Link_001",
          serviceDate: 20240808,
          patient_name: "THOMAS YAO",
          patientId: "000043859",
          services: [
            {
              procedureCode: "99211",
              billedAmount: 35,
              paidAmount: 0,
              totalAdjustment: 35,
              deductible: 0,
              copay: 0,
              coinsurance: 0,
              adjustments: [
                { group_code: "CO", reason_code: "16", adjustment_amount: 35 }
              ],
              remarks: [{ remark_code: "N290" }],
              modifiers: ["25"]
            },
            {
              procedureCode: "93000",
              billedAmount: 40,
              paidAmount: 0,
              totalAdjustment: 40,
              deductible: 0,
              copay: 0,
              coinsurance: 0,
              adjustments: [
                { group_code: "CO", reason_code: "16", adjustment_amount: 40 }
              ],
              remarks: [{ remark_code: "N290" }],
              modifiers: ["59"]
            },
            {
              procedureCode: "93015",
              billedAmount: 275,
              paidAmount: 0,
              totalAdjustment: 275,
              deductible: 0,
              copay: 0,
              coinsurance: 0,
              adjustments: [
                { group_code: "CO", reason_code: "16", adjustment_amount: 275 }
              ],
              remarks: [{ remark_code: "N290" }],
              modifiers: []
            }
          ]
        }
      ]
    },
    status: "waiting"
  },
  {
    id: "DG2",
    responsibility: "Provider",
    denialReason: "Missing prior authorization",
    insuranceName: "Health Plan of San Mateo",
    carc: "197",
    carcDescription: "Precertification/authorization/notification absent.",
    rarc: "N517",
    rarcDescription: "Prior authorization not found.",
    denials: "1",
    totalCharges: "$335.00",
    details: {
      carc: "197",
      rarc: "N517",
      claims: [
        {
          claim_id: "029465",
          status: 4, // Denied status
          payer_name: "HEALTH PLAN OF SAN MATEO",
          transaction_date: 20240814,
          billedAmount: 335,
          paidAmount: 0,
          totalAdjustment: 335,
          patientResponsibility: 0,
          linker: "Link_002",
          serviceDate: 20240814,
          patient_name: "ANA ARROYO DEL CID",
          patientId: "94376867G",
          services: [
            {
              procedureCode: "93304",
              billedAmount: 185,
              paidAmount: 0,
              totalAdjustment: 185,
              deductible: 0,
              copay: 0,
              coinsurance: 0,
              adjustments: [
                { group_code: "CO", reason_code: "197", adjustment_amount: 185 }
              ],
              remarks: [{ remark_code: "N517" }],
              modifiers: ["TC"]
            },
            {
              procedureCode: "93325",
              billedAmount: 99,
              paidAmount: 0,
              totalAdjustment: 99,
              deductible: 0,
              copay: 0,
              coinsurance: 0,
              adjustments: [
                { group_code: "CO", reason_code: "197", adjustment_amount: 99 }
              ],
              remarks: [{ remark_code: "N517" }],
              modifiers: ["TC"]
            },
            {
              procedureCode: "93321",
              billedAmount: 51,
              paidAmount: 0,
              totalAdjustment: 51,
              deductible: 0,
              copay: 0,
              coinsurance: 0,
              adjustments: [
                { group_code: "CO", reason_code: "197", adjustment_amount: 51 }
              ],
              remarks: [{ remark_code: "N517" }],
              modifiers: ["TC"]
            }
          ]
        }
      ]
    },
    status: "waiting"
  },
  
];



export const DenialMonthData = [
  { month: "August 2024", deniedClaims: 20, dollarAmount: "$6,131.55", patientsAffected: 14 },
  { month: "July 2024", deniedClaims: 26, dollarAmount: "$13,527.11", patientsAffected: 17 },
  { month: "June 2024", deniedClaims: 17, dollarAmount: "$11,705.26", patientsAffected: 9 },
  { month: "May 2024", deniedClaims: 7, dollarAmount: "$1,773.54", patientsAffected: 7 },
  { month: "April 2024", deniedClaims: 6, dollarAmount: "$11,512.76", patientsAffected: 6 },
]

export const WorkingClaims: SubmittedClaim[] = [
  {
    demographicInfo: {
      patientName: "THOMAS YAO",                     // From `NM1*IL*1*YAO*THOMAS`
      relationshipToGuarantor: "Self",               // "18" in `SBR*P*18` meaning "Self"
      insuredId: "000043859",                        // From `MI*000043859`
      patientDOB: 20101122,                          // From `DMG*D8*20101122`
      patientAddress: "2443 CANTALISE DR, DUBLIN, CA, 94568",
      patientGender: "M"                             // From `DMG*D8*20101122*M`
    },
    claimInfo: {
      claimId: "029364",                             // From `CLM*029364`
      serviceDate: 20240808,                         // From `DTP*472*D8*20240808` (first service date)
      chargeAmount: 585.00,                             // From `CLM*029364*585`
      services: [
        {
          procedureCode: "99211",                    // From `SV1*HC:99211:25*35`
          serviceDate: "20240808",                   // From `DTP*472*D8*20240808`
          modifiers: ["25"]                          // Modifier from `HC:99211:25`
        },
        {
          procedureCode: "93000",                    // From `SV1*HC:93000:59*40`
          serviceDate: "20240808",
          modifiers: ["59"]
        },
        {
          procedureCode: "93015",                    // From `SV1*HC:93015*275`
          serviceDate: "20240808",
          modifiers: []
        },
        {
          procedureCode: "94200",                    // From `SV1*HC:94200*50`
          serviceDate: "20240808",
          modifiers: []
        },
        {
          procedureCode: "94375",                    // From `SV1*HC:94375*85`
          serviceDate: "20240808",
          modifiers: []
        },
        {
          procedureCode: "94680",                    // From `SV1*HC:94680*100`
          serviceDate: "20240808",
          modifiers: []
        }
      ],
      diagnoses: ["Q213"],                           // From `HI*ABK:Q213`
      priorAuth: "YAOTHO0001"                        // From `REF*EA*YAOTHO0001`
    },
    providerInfo: {
      taxId: "010745911",                            // From `REF*EI*010745911`
      renderingNPI: "1598977670",                    // From `NM1*85*2*HEART OF THE VALLEY...*XX*1598977670`
      billingAddress: "5933 CORONADO LANE, SUITE 104, PLEASANTON, CA, 945888518",
      billingNPI: "1598977670",
      referringNPI: "1740242189"                     // From `NM1*DN*1*WANG*TING*W***XX*1740242189`
    },
    payerInfo: {
      payerName: "ALAMEDA ALLIANCE FOR HEALTH",      // From `NM1*PR*2*ALAMEDA ALLIANCE FOR HEALTH`
      payerAddress: "PO BOX 2460, ALAMEDA, CA, 945010460"
    }
  },
  {
    demographicInfo: {
      patientName: "ANA ARROYO DEL CID",             // From `NM1*IL*1*ARROYO DEL CID*ANA*L`
      relationshipToGuarantor: "Self",               // "18" in `SBR*P*18` meaning "Self`
      insuredId: "94376867G",                        // From `MI*94376867G`
      patientDOB: 20210327,                          // From `DMG*D8*20210327`
      patientAddress: "179 A WEST HILLSDALE BLV, SAN MATEO, CA, 94403",
      patientGender: "F"                             // From `DMG*D8*20210327*F`
    },
    claimInfo: {
      claimId: "029465",                             // From `CLM*029465`
      serviceDate: 20240814,                         // From `DTP*472*D8*20240814` (first service date)
      chargeAmount: 335,                             // From `CLM*029465*335`
      services: [
        {
          procedureCode: "93304",                    // From `SV1*HC:93304:TC*185`
          serviceDate: "20240814",                   // From `DTP*472*D8*20240814`
          modifiers: ["TC"]                          // Modifier from `HC:93304:TC`
        },
        {
          procedureCode: "93325",                    // From `SV1*HC:93325:TC*99`
          serviceDate: "20240814",
          modifiers: ["TC"]
        },
        {
          procedureCode: "93321",                    // From `SV1*HC:93321:TC*51`
          serviceDate: "20240814",
          modifiers: ["TC"]
        }
      ],
      diagnoses: ["Q210"],                           // From `HI*ABK:Q210`
      priorAuth: "ARRANA0001"                        // From `REF*EA*ARRANA0001`
    },
    providerInfo: {
      taxId: "010745911",                            // From `REF*EI*010745911`
      renderingNPI: "1598977670",                    // From `NM1*85*2*HEART OF THE VALLEY...*XX*1598977670`
      billingAddress: "5933 CORONADO LANE, SUITE 104, PLEASANTON, CA, 945888518",
      billingNPI: "1598977670"
    },
    payerInfo: {
      payerName: "Health Plan of San Mateo",         // From `NM1*PR*2*HEALTH PLAN OF SAN MATEO`
      payerAddress: "801 GATEWAY BLVD. STE. 100, SOUTH SAN FRANCISCO, CA, 94080"
    }
  }
]

//so in real life i would probably get the AI (or me) to create this object, and submittedclaims would be from parsing our claims. 

export const tasks: Tasks[] = [
  {
    category: "demographicInfo",
    details: ["insuredId", "patientName"],
    claimId: "029364",
  },
  {
    category: "claimInfo",
    details: ["priorAuth"],
    claimId: "029364",
  },
  {
    category: "claimInfo",
    details: ["priorAuth"],
    claimId: "029465",
  }
]