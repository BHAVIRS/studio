"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AtSign, QrCode, Smartphone, ArrowRight, IndianRupee, ShieldCheck, ShoppingCart, UserPlus, Repeat } from 'lucide-react';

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
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

const formSchema = PaymentRiskInputSchema.omit({ transactionHour: true });

type PaymentFormValues = z.infer<typeof formSchema>;

interface PaymentFormProps {
  onSubmit: (values: PaymentFormValues) => void;
}

export default function PaymentForm({ onSubmit }: PaymentFormProps) {
  const [activeTab, setActiveTab] = useState<'UPI ID' | 'Mobile Number' | 'QR Code'>('UPI ID');

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      paymentMethod: 'UPI ID',
      amount: undefined,
      payeeIdentifier: '',
      merchantCategory: "Miscellaneous",
      isNewPayee: true,
      deviceChange: false,
    },
  });

  const handleTabChange = (value: string) => {
    const newTab = value as 'UPI ID' | 'Mobile Number' | 'QR Code';
    setActiveTab(newTab);
    form.setValue('paymentMethod', newTab);
    form.setValue('payeeIdentifier', '');
    form.clearErrors('payeeIdentifier');
  };
  
  const placeholderText = {
      "UPI ID": "e.g., username@bank",
      "Mobile Number": "e.g., 9876543210",
      "QR Code": ""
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
                  <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg bg-muted/30">
                      <QrCode className="h-16 w-16 mb-4" />
                      <p>QR code scanning is coming soon.</p>
                      <p className="text-sm">Please use UPI ID or Mobile Number.</p>
                  </div>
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

            <div className="grid grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="isNewPayee"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                        <div className="space-y-0.5">
                            <FormLabel className="flex items-center gap-2"><UserPlus/> New Payee</FormLabel>
                        </div>
                        <FormControl>
                            <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            />
                        </FormControl>
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="deviceChange"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                        <div className="space-y-0.5">
                            <FormLabel className="flex items-center gap-2"><Repeat/> New Device</FormLabel>
                        </div>
                        <FormControl>
                            <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            />
                        </FormControl>
                        </FormItem>
                    )}
                />
            </div>
            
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

            <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground text-base font-bold py-6" disabled={activeTab === 'QR Code' || !form.formState.isValid}>
              Proceed
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
