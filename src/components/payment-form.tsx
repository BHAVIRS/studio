"use client";

import { useState, useRef, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import jsQR from 'jsqr';
import { AtSign, QrCode, Smartphone, ArrowRight, IndianRupee, ShieldCheck, ShoppingCart, Video, VideoOff } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PaymentRiskInputSchema } from '@/ai/flows/schemas';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertTitle, AlertDescription } from './ui/alert';

const formSchema = PaymentRiskInputSchema.omit({ 
    transactionHour: true,
    isNewPayee: true,
    deviceChange: true,
});

type PaymentFormValues = z.infer<typeof formSchema>;

interface PaymentFormProps {
  onSubmit: (values: PaymentFormValues) => void;
}

export default function PaymentForm({ onSubmit }: PaymentFormProps) {
  const [activeTab, setActiveTab] = useState<'UPI ID' | 'Mobile Number' | 'QR Code'>('UPI ID');
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  const { toast } = useToast();

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      paymentMethod: 'UPI ID',
      amount: undefined,
      payeeIdentifier: '',
      merchantCategory: "Miscellaneous",
    },
  });

  const stopCamera = useCallback(() => {
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
      requestRef.current = undefined;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  }, []);

  
  const scanQrCode = useCallback(() => {
    if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        canvas.height = video.videoHeight;
        canvas.width = video.videoWidth;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert',
        });
        if (code && code.data) {
           try {
              const url = new URL(code.data);
              if (url.protocol === "upi:") {
                  const payeeId = url.searchParams.get('pa');
                  const payeeName = url.searchParams.get('pn');
                  const amount = url.searchParams.get('am');

                  if(payeeId) {
                      stopCamera();
                      toast({
                          title: 'QR Code Scanned!',
                          description: `Payee: ${payeeName || payeeId}`,
                      });
                      
                      // Switch tab and set values
                      handleTabChange('UPI ID');
                      form.setValue('payeeIdentifier', payeeId, { shouldValidate: true });
                      if(amount) {
                         form.setValue('amount', parseFloat(amount), { shouldValidate: true });
                      }
                      
                      return; // Stop scanning
                  } else {
                      throw new Error('No payee address found in QR code.');
                  }
              } else {
                  throw new Error('Not a valid UPI QR code.');
              }
           } catch (e: any) {
               console.error("QR Scan Error:", e);
               toast({
                  title: 'Invalid QR Code',
                  description: e.message || 'Could not extract a valid UPI ID. Please try again.',
                  variant: 'destructive'
               });
           }
        }
      }
    }
    requestRef.current = requestAnimationFrame(scanQrCode);
  }, [form, stopCamera, toast]);


  const handleTabChange = (value: string) => {
    const newTab = value as 'UPI ID' | 'Mobile Number' | 'QR Code';
    setActiveTab(newTab);
    form.setValue('paymentMethod', newTab);
    
    if (newTab !== 'QR Code') {
        stopCamera();
    }
  };

  useEffect(() => {
    return () => {
      // Ensure camera is stopped when component unmounts
      stopCamera();
    };
  }, [stopCamera]);

  useEffect(() => {
    if (activeTab === 'QR Code') {
        const getCameraPermission = async () => {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
            setHasCameraPermission(true);
            if (videoRef.current) {
              videoRef.current.srcObject = stream;
              // Wait for the video to be ready before scanning
              videoRef.current.onloadedmetadata = () => {
                if (requestRef.current) {
                    cancelAnimationFrame(requestRef.current);
                }
                requestRef.current = requestAnimationFrame(scanQrCode);
              }
            }
          } catch (error) {
            console.error('Error accessing camera:', error);
            setHasCameraPermission(false);
            toast({
              variant: 'destructive',
              title: 'Camera Access Denied',
              description: 'Please enable camera permissions in your browser settings.',
            });
          }
        };
        getCameraPermission();
      } else {
        stopCamera();
      }
  
      return () => {
          if (requestRef.current) {
              cancelAnimationFrame(requestRef.current);
          }
      }
  }, [activeTab, toast, stopCamera, scanQrCode]);

  const placeholderText = {
      "UPI ID": "e.g., username@bank",
      "Mobile Number": "e.g., 9876543210",
      "QR Code": "Scan a QR code"
  }
  
  const labelText = {
      "UPI ID": "Payee UPI ID",
      "Mobile Number": "Payee Mobile Number",
      "QR Code": ""
  }

  return (
    <Card className="w-full shadow-lg border-2 border-transparent hover:border-primary/20 transition-all duration-300">
      <CardHeader className="text-center">
        <div className="flex justify-center items-center gap-2 mb-2">
            <ShieldCheck className="h-8 w-8 text-primary"/>
            <CardTitle className="font-headline text-3xl">GoSafe</CardTitle>
        </div>
        <CardDescription>Pay with confidence. AI-powered security.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="UPI ID"><AtSign className="h-4 w-4 mr-2"/>UPI ID</TabsTrigger>
                <TabsTrigger value="Mobile Number"><Smartphone className="h-4 w-4 mr-2"/>Mobile</TabsTrigger>
                <TabsTrigger value="QR Code"><QrCode className="h-4 w-4 mr-2"/>QR</TabsTrigger>
              </TabsList>
              
              <TabsContent value="UPI ID" className="mt-4" />
              <TabsContent value="Mobile Number" className="mt-4" />

              <TabsContent value="QR Code" className="mt-6 text-center space-y-4 text-muted-foreground">
                <div className="relative w-full aspect-square bg-muted rounded-lg overflow-hidden flex items-center justify-center">
                  <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                  <canvas ref={canvasRef} className="hidden" />
                  {hasCameraPermission === false && (
                     <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 p-4">
                        <VideoOff className="h-12 w-12 text-white mb-4"/>
                        <p className="text-white font-semibold">Camera Access Denied</p>
                        <p className="text-white/80 text-sm">Please enable camera permissions.</p>
                    </div>
                  )}
                   {hasCameraPermission === true && (
                     <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-3/4 h-3/4 border-4 border-white/50 border-dashed rounded-lg"></div>
                     </div>
                   )}
                </div>
                {hasCameraPermission === null && (
                    <div className="flex items-center justify-center text-sm text-muted-foreground">
                        <Video className="h-4 w-4 mr-2 animate-pulse" />
                        Requesting camera access...
                    </div>
                )}
                 {hasCameraPermission === false && (
                    <Alert variant="destructive">
                        <AlertTitle>Camera Access Required</AlertTitle>
                        <AlertDescription>
                          Please allow camera access to use this feature.
                        </AlertDescription>
                    </Alert>
                )}
              </TabsContent>
            </Tabs>
            
            <div className="space-y-6 data-[hidden=true]:hidden" data-hidden={activeTab === 'QR Code'}>
                 <FormField
                    control={form.control}
                    name="payeeIdentifier"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{labelText[activeTab]}</FormLabel>
                        <FormControl>
                          <Input placeholder={placeholderText[activeTab]} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
            </div>

            <FormField
              control={form.control}
              name="merchantCategory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Merchant Category</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <ShoppingCart className="h-4 w-4 mr-2 text-muted-foreground"/>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Dining">Dining</SelectItem>
                      <SelectItem value="Shopping">Shopping</SelectItem>
                      <SelectItem value="Groceries">Groceries</SelectItem>
                      <SelectItem value="Travel">Travel</SelectItem>
                      <SelectItem value="Entertainment">Entertainment</SelectItem>
                      <SelectItem value="Health">Health</SelectItem>
                      <SelectItem value="Miscellaneous">Miscellaneous</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <div className="relative">
                        <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input type="number" placeholder="0.00" className="pl-10 text-lg" {...field} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground text-base font-bold py-6" disabled={form.formState.isSubmitting}>
              Proceed
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
