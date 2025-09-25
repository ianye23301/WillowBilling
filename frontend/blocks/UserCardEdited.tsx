// This file is created to fit the new temporary schema that we created. 
/*
[
  {
    "code": "N18.30",
    "description": "Chronic kidney disease, stage 3 unspecified",
    "justification": "This code is chosen because the patient has been diagnosed with CKD Stage III. The unspecified stage 3 code is used as there is no further specification of whether it is stage 3a or 3b. This code accurately represents the patient's diagnosed condition and aligns with the ICD-10-CM guidelines for coding CKD."
  },
  {
    "code": "R60.9",
    "description": "Edema, unspecified",
    "justification": "This code is selected to represent the edema mentioned in the patient's diagnosis. As there is no specific information about the type or location of the edema, and no direct linkage to the CKD is specified, the unspecified edema code is most appropriate. This follows the guideline to code conditions separately when no combination code exists."
  }
]

*/


// This will be depreciated soon


import {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import Image from "next/image";
import defaultImage from "@/public/images/default-avatar.jpg";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Sparkles } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import diagnosisData from "@/public/mock-data/diagnosis.json";
import { AnyARecord } from "dns";
import nta_import from "@/public/icd_mapping_trimmed.json";  // Import the JSON mapping
export interface Diagnosis {
  icd_code: string;
  description: string;
  short_summary: string;
  long_summary: string;
  quotes: string[];
  primary: boolean;
}
import nta_score_import from "@/public/nta_score.json"

interface UserCardProps {
  className?: string;
  diagnosis: Diagnosis;
}


export default function UserCard({ className, diagnosis }: UserCardProps) {
  const comorbidity = nta_import[diagnosis.icd_code.trim() as keyof typeof nta_import];

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row justify-between">
        <div className="flex flex-row items-center truncate">
          <div className="min-w-0 flex flex-row">
            <p className="text-lg font-medium truncate">{diagnosis.icd_code}</p>
            <p className="text- text-muted-foreground truncate pl-2">|</p>
            <p className="text-lg text-muted-foreground truncate pl-2">
              {diagnosis.description}
            </p>

            {
              diagnosis.primary &&
              <Badge variant="default" className="ml-4 text-white">
                Primary Diagnosis
              </Badge>
            }
            {comorbidity &&
              <Badge variant="outline" className="ml-4 bg-[#8271EB] text-white">
                NTA: {comorbidity}
              </Badge>
            }
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-start space-y-4">
          <div className="text-sm">
            <span className="text-muted-foreground">
              {diagnosis.short_summary}
            </span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col space-y-4 w-full">
        <Separator />
        <div className="justify-between flex flex-row w-full items-center">
          <ProfileSheet diagnosis={diagnosis} />
        </div>
      </CardFooter>
    </Card>
  );
}

const ProfileSheet = ({ diagnosis }: { diagnosis: Diagnosis }) => {
  const comorbidity = nta_import[diagnosis.icd_code.trim() as keyof typeof nta_import];

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="default"
          className="group relative overflow-hidden transition-all duration-300 hover:pr-10"
        >
          <span className="relative z-10 transition-transform duration-300 group-hover:-translate-x-4">
            View
          </span>
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent className="overflow-y-auto">
        <SheetHeader className="">
          <SheetTitle className="flex flex-row items-center">
            <div>{diagnosis.icd_code}</div>
            <div>
              {diagnosis.primary && (
                <Badge
                  variant="default"
                  className="ml-4 text-white relative"
                  style={{ top: '-3px' }} // Adjust this value as needed
                >
                  Primary Diagnosis
                </Badge>
              )}
            </div>
          </SheetTitle>

          <SheetDescription className="flex flex-row">
            <div>
              {diagnosis.description}
            </div>
            <div>
            </div>



          </SheetDescription>

        </SheetHeader>
        <Separator className="mt-4 mb-4" />
        <div className="flex flex-col space-y-4 gap-2">
          <div className="bg-secondary rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-4"> ICD-10-CM Code Summary:</h3>
            <p className="text-sm text-muted-foreground">
              {diagnosis.long_summary}
            </p>
            <p>
              {comorbidity &&
                <div className="mt-4 flex flex-col font-semibold text-xs">
                  <div className="mb-2">
                    NTA: {comorbidity}
                  </div>
                  <div>
                    Reimbursement score: {nta_score_import[comorbidity as keyof typeof nta_score_import]}
                  </div>
                </div>
              }
            </p>
          </div>


          <div>
            <h3 className="text-lg font-semibold mb-4"> Quotes </h3>
            <div className="space-y-4">
              {diagnosis.quotes ? diagnosis.quotes.map((quote: string, index: number) => (
                <div
                  key={index}
                  className="pl-4 py-2 relative border-l border-[#8271EB]"
                  style={{ borderLeftWidth: '3px' }}
                >
                  <p className="text-sm text-muted-foreground italic">
                    "{quote}"
                  </p>
                </div>
              )) : <p className="text-sm text-muted-foreground italic">
                "No quotes found"
              </p>}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};