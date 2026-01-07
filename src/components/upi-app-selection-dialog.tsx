"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";

const GooglePayIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M10.187 10.354L10.185 10.352L5.803 5.973C5.16 5.33 4.254 4.998 3.3 5.002C1.48 5.002 0 6.48 0 8.303V8.311C0 9.535 0.65 10.613 1.646 11.233L7.33 14.863L10.187 10.354Z"
      fill="#FDBA3A"
    />
    <path
      d="M17.354 11.233C18.35 10.613 19 9.535 19 8.31V8.302C19 6.48 17.52 5 15.7 5C14.746 5 13.84 5.33 13.197 5.974L8.815 10.352L11.672 14.863L17.354 11.233Z"
      fill="#F68223"
    />
    <path
      d="M7.33 14.863L4.473 19.373C5.116 19.782 5.91 20 6.75 20C8.57 20 10.05 18.522 10.05 16.7V16.691C10.05 15.86 9.71 15.093 9.155 14.54L7.33 14.863Z"
      fill="#EA4335"
    />
    <path
      dM="M11.67 14.863L14.528 19.373C15.17 19.782 15.96 20 16.8 20C18.62 20 20.1 18.522 20.1 16.7V16.691C20.1 15.86 19.76 15.093 19.205 14.54L11.67 14.863Z"
      fill="#568EF6"
    />
    <path
      d="M10.187 10.354L8.815 10.352L7.33 14.863L9.156 14.54C9.71 15.094 10.05 15.862 10.05 16.692V16.702C10.05 18.523 11.53 20 13.35 20C14.19 20 14.98 19.783 15.624 19.373L17.354 11.233L11.671 14.863L10.187 10.354Z"
      fill="#2562D9"
    />
    <path
      d="M13.197 5.974L5.803 5.973C5.16 5.33 4.254 5 3.3 5C1.48 5 0 6.478 0 8.298V8.307C0 9.53 0.65 10.608 1.646 11.228L10.187 10.354L13.197 5.974Z"
      fill="#43A5F0"
    />
  </svg>
);

const SuperMoneyIcon = () => (
    <svg 
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="rounded-full"
    >
        <circle cx="12" cy="12" r="12" fill="#8A2BE2"/>
        <text x="12" y="16" fontFamily="Arial, Helvetica, sans-serif" fontSize="12" fill="white" textAnchor="middle" fontWeight="bold">S</text>
    </svg>
);


interface UpiAppSelectionDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAppSelect: (appName: string) => void;
  amount: number;
  payeeName: string;
}

export default function UpiAppSelectionDialog({
  isOpen,
  onOpenChange,
  onAppSelect,
  amount,
  payeeName,
}: UpiAppSelectionDialogProps) {

  const upiApps = [
    { name: "Google Pay", icon: <GooglePayIcon /> },
    { name: "Super Money", icon: <SuperMoneyIcon /> },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">Complete Payment</DialogTitle>
          <DialogDescription className="text-center">
            Pay ₹{amount.toFixed(2)} to {payeeName}
          </DialogDescription>
        </DialogHeader>
        <Separator />
        <div className="flex flex-col space-y-2 pt-2">
            <p className="text-sm font-medium text-muted-foreground mb-2">Select an app to pay</p>
            {upiApps.map((app) => (
                <Button
                    key={app.name}
                    variant="outline"
                    className="h-14 justify-start text-base"
                    onClick={() => onAppSelect(app.name)}
                >
                    <div className="w-8 h-8 mr-4 flex items-center justify-center">
                        {app.icon}
                    </div>
                    {app.name}
                </Button>
            ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
