"use client";

import { useState } from 'react';
import type { PaymentRiskOutput, PaymentRiskInput } from "@/ai/flows/schemas";
import { getRiskExplanationAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Info, Loader2, ShieldAlert, ShieldCheck, ThumbsUp } from "lucide-react";
import TrustScoreGauge from './trust-score-gauge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import UpiAppSelectionDialog from './upi-app-selection-dialog';

interface TrustAssessmentProps {
  data: PaymentRiskOutput;
  formData: PaymentRiskInput;
  onBack: () => void;
}

export default function TrustAssessment({ data, formData, onBack }: TrustAssessmentProps) {
  const { toast } = useToast();
  const [explanation, setExplanation] = useState<string>('');
  const [isLoadingExplanation, setIsLoadingExplanation] = useState(false);
  const [isUpiDialogOpen, setIsUpiDialogOpen] = useState(false);
  
  const trustScore = data.riskScore;

  const handleGetExplanation = async () => {
    if (explanation) return; // Don't fetch if already loaded
    setIsLoadingExplanation(true);
    const paymentDetails = `Paying ${formData.amount} to ${formData.payeeIdentifier} via ${formData.paymentMethod}`;
    try {
      const result = await getRiskExplanationAction(trustScore, paymentDetails);
      setExplanation(result.explanation);
    } catch (error) {
        toast({
            title: "Error",
            description: "Could not fetch detailed explanation.",
            variant: "destructive"
        })
    } finally {
        setIsLoadingExplanation(false);
    }
  };

  const handlePayNow = () => {
    setIsUpiDialogOpen(true);
  };

  const handleUpiAppSelect = (appName: string) => {
    setIsUpiDialogOpen(false);
    
    const amount = formData.amount.toString();
    const payeeIdentifier = formData.payeeIdentifier;
    const transactionNote = 'Payment via GoSafe App';

    let upiUrl = '';

    if (formData.paymentMethod === 'UPI ID') {
      upiUrl = `upi://pay?pa=${encodeURIComponent(payeeIdentifier)}&pn=${encodeURIComponent(payeeIdentifier)}&am=${encodeURIComponent(amount)}&cu=INR&tn=${encodeURIComponent(transactionNote)}`;
    } else if (formData.paymentMethod === 'Mobile Number') {
      // Create a VPA from the mobile number. This is a common fallback.
      const payeeVpa = `${payeeIdentifier}@upi`;
      // When using mobile number, construct the PA but omit the PN to avoid conflicts in some apps.
      upiUrl = `upi://pay?pa=${encodeURIComponent(payeeVpa)}&am=${encodeURIComponent(amount)}&cu=INR&tn=${encodeURIComponent(transactionNote)}`;
    }


    toast({
      title: `Redirecting to ${appName}...`,
      description: "You will be redirected to complete your payment.",
    });

    if (upiUrl) {
      // Redirect to the UPI app
      window.location.href = upiUrl;
    } else {
       toast({
          title: "Payment Error",
          description: "Could not construct payment link for the selected method.",
          variant: 'destructive'
       })
    }
  }
  
  const TrustIndicator = () => {
    if (trustScore < 25) {
        return (
            <div className="flex items-center gap-2 font-semibold text-destructive">
                <ShieldAlert className="h-5 w-5" />
                <span>Low Trust</span>
            </div>
        );
    }
    if (trustScore < 60) {
        return (
            <div className="flex items-center gap-2 font-semibold text-primary">
                <ShieldCheck className="h-5 w-5" />
                <span>Moderate Trust</span>
            </div>
        );
    }
    return (
        <div className="flex items-center gap-2 font-semibold text-accent">
            <ThumbsUp className="h-5 w-5" />
            <span>High Trust</span>
        </div>
    );
  }

  return (
    <>
    <Card className="w-full shadow-lg">
      <CardHeader>
        <div className="flex items-start justify-between">
            <div>
                <CardTitle className="font-headline text-2xl">Trust Assessment</CardTitle>
                <CardDescription>Review the transaction's trust level before proceeding.</CardDescription>
            </div>
             <Button variant="ghost" size="icon" onClick={onBack} className="h-8 w-8 shrink-0">
                <ArrowLeft className="h-5 w-5" />
                <span className="sr-only">Go Back</span>
            </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col items-center gap-4">
          <TrustScoreGauge score={trustScore} />
          <div className="text-center">
            <TrustIndicator />
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="font-semibold text-foreground">Recommendation</h3>
          <p className="text-sm text-muted-foreground p-4 bg-muted rounded-lg border">{data.recommendation}</p>
        </div>
        
        <div className="space-y-3">
            <h3 className="font-semibold text-foreground">Contributing Factors</h3>
             <div className="flex flex-wrap gap-2">
                {data.riskFactors.length > 0 ? data.riskFactors.map((factor, index) => (
                    <Badge key={index} variant="secondary">{factor}</Badge>
                )) : <p className="text-sm text-muted-foreground">No specific factors identified.</p>}
            </div>
        </div>
        
        <Accordion type="single" collapsible onValueChange={handleGetExplanation}>
          <AccordionItem value="item-1">
            <AccordionTrigger className="text-sm font-semibold hover:no-underline">
                <div className="flex items-center gap-2">
                    <Info className="h-4 w-4"/>
                    <span>AI-Powered Explanation</span>
                </div>
            </AccordionTrigger>
            <AccordionContent>
                {isLoadingExplanation && <div className="flex items-center gap-2 text-muted-foreground p-4"><Loader2 className="h-4 w-4 animate-spin"/> Loading detailed explanation...</div>}
                {explanation && <p className="text-sm text-muted-foreground pt-2">{explanation}</p>}
            </AccordionContent>
          </AccordionItem>
        </Accordion>

      </CardContent>
      <CardFooter>
        <Button onClick={handlePayNow} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground text-base font-bold py-6" disabled={trustScore < 25}>
            Pay ₹{formData.amount} Now
        </Button>
      </CardFooter>
    </Card>
    <UpiAppSelectionDialog
      isOpen={isUpiDialogOpen}
      onOpenChange={setIsUpiDialogOpen}
      onAppSelect={handleUpiAppSelect}
      amount={formData.amount}
      payeeName={formData.payeeIdentifier}
    />
   </>
  );
}
