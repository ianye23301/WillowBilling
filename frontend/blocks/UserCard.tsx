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

interface UserCardProps {
  className?: string;
  diagnosis: any;
  code: string;
}



export default function UserCard({ className, diagnosis, code }: UserCardProps) {
  return (
    <Card className={className}>
      <CardHeader className="flex flex-row justify-between">
        <div className="flex flex-row items-center truncate">
          <div className="min-w-0 flex flex-row">
            <p className="text-lg font-medium truncate">{code}</p>
            <p className="text-lg text-muted-foreground truncate pl-2">|</p>
            <p className="text-lg text-muted-foreground truncate pl-2">
              {diagnosis.diagnosis_description}
            </p>
          </div>
          <div className="ml-2">
          {diagnosis.primary &&  <div className="flex flex-row items-start justify-center space-x-2 pb-2">
          <Badge variant="default" className="font-normal">
            Primary
          </Badge>
        </div>}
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
          <div className="text-xs text-muted-foreground pr-3">
            {diagnosis.quotes ? diagnosis.quotes[0] : "No quotes found"}
          </div>

          {/* Profile Sheet */}
          <ProfileSheet diagnosis={diagnosis} code={code}/>
        </div>
      </CardFooter>
    </Card>
  );
}

const ProfileSheet = ({diagnosis, code}: {diagnosis: any, code: string}) => {
  return (
    <Sheet>
      {/* What is rendered */}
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
        <SheetHeader>
          <SheetTitle>{code}</SheetTitle>
          <SheetDescription className = "flex flex-row space-x-2 ">

            <span>
            {diagnosis.diagnosis_description}
            </span>



            <span>
            {diagnosis.primary &&         <div className="flex flex-row items-start justify-center space-x-2 ml-1 -translate-y-1">
          <Badge variant="default" className="font-normal">
            Primary
          </Badge>
        </div>}
            </span>

          </SheetDescription>
        </SheetHeader>
        <Separator className="mt-4 mb-4" />

        <div className="flex flex-col space-y-4 gap-2">
          <div className="bg-secondary rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <span className="">Willow</span>{" "}
              <span className="font-normal ml-1"> Report Summary </span>
              <Sparkles className="ml-2 h-4 w-4 text-primary" />
            </h3>
            <p className="text-sm text-muted-foreground">
              {diagnosis.long_summary}
            </p>
          </div>

          <Separator />

          <div>
            <h3 className="text-lg font-semibold mb-4"> Quotes </h3>
            <div className="space-y-4">
              { diagnosis.quotes ? diagnosis.quotes.map((quote: string, index: number) => (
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

          <Separator />


          {/* Quotes getting removed. */}
{/* 
          <div className="bg-secondary rounded-lg p-4">
            <h3 className="text-lg font-semibold"> Notes </h3>
            <div className="flex flex-col space-y-4 mt-2">
              <AnalysisSection
                title="Clinical History"
                content={[
                  "Diagnosed with Type 2 Diabetes Mellitus 5 years ago",
                  "Established chronic condition without noted progression",
                  "No history of diabetic emergencies or hospitalizations",
                ]}
              />
              <AnalysisSection
                title="Current Management"
                content={[
                  "Blood sugar levels managed with oral medication",
                  "No indication of insulin dependency",
                  "Regular follow-ups suggest stable condition",
                ]}
              />
              <AnalysisSection
                title="Absence of Complications"
                content={[
                  "No signs of diabetic neuropathy in physical examination",
                  "Ophthalmological review doesn't indicate retinopathy",
                  "Renal function tests within normal limits, ruling out nephropathy",
                ]}
              />
              <AnalysisSection
                title="Patient Behavior"
                content={[
                  "Reports compliance with medication regimen (↑ reliability)",
                  "Admits to lapses in diet and exercise (↑ risk factor)",
                  "Engaged in self-monitoring of blood glucose (↑ self-management)",
                ]}
              />
            </div>
          </div> */}

          {/* Disclosure Statement */}
          <div className="mt-auto bg-primary/10 pt-4 rounded-lg">
            <p className="text-xs text-muted-foreground mt-2">
              Based on the comprehensive analysis of the patient's history,
              current management, and absence of complications, Willow has a
              high confidence in the {code} diagnosis.
            </p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

const AnalysisSection = ({
  title,
  content,
}: {
  title: string;
  content: string[];
}) => (
  <div className="border-l-4 border-primary">
    <h4 className="text-md font-medium mb-2">{title}</h4>
    <ul className="text-sm space-y-1">
      {content.map((item, index) => (
        <li key={index} className="flex items-start">
          <span className="text-primary mr-2">•</span>
          {item}
        </li>
      ))}
    </ul>
  </div>
);
