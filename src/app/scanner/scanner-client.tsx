"use client";

import { useState, useEffect, useRef, useTransition } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Camera, QrCode, AlertCircle, Loader2 } from 'lucide-react';
import { Html5Qrcode, Html5QrcodeScannerState } from 'html5-qrcode';
import { Input } from '@/components/ui/input';
import { scanJarDelivery, scanJarReturn } from '@/lib/services/jar-tracking-service';

export default function ScannerClient() {
  const { toast } = useToast();
  const qrScannerRef = useRef<Html5Qrcode | null>(null);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scanType, setScanType] = useState<'delivery' | 'return'>('delivery');
  const [customerId, setCustomerId] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [isProcessing, startTransition] = useTransition();
  
  useEffect(() => {
    return () => {
      // Cleanup scanner when component unmounts
      if (qrScannerRef.current && qrScannerRef.current.isScanning) {
        qrScannerRef.current.stop().catch(err => console.error("Failed to stop scanner", err));
      }
    };
  }, []);

  const onScanSuccess = (decodedText: string) => {
    stopScan(); // Stop the camera immediately
    setScanResult(decodedText);
    
    startTransition(async () => {
      let result;
      if (scanType === 'delivery') {
        if (!customerId) {
          toast({
            variant: 'destructive',
            title: 'Customer ID Required',
            description: 'Cannot process delivery scan without a customer ID.',
          });
          return;
        }
        result = await scanJarDelivery(decodedText, customerId);
      } else {
        result = await scanJarReturn(decodedText);
      }

      if (result.success) {
        toast({
          title: "Scan Processed Successfully!",
          description: result.message,
          className: "bg-accent text-accent-foreground",
        });
      } else {
        toast({
          variant: 'destructive',
          title: "Processing Failed",
          description: result.message,
        });
      }
    });
  };

  const onScanFailure = (error: any) => {
    // Continuous scanning, so we don't need to show an error for every failed frame.
  };
  
  const startScan = async () => {
    if (scanType === 'delivery' && !customerId) {
        toast({
            variant: 'destructive',
            title: 'Customer ID Required',
            description: 'Please enter a customer ID before scanning for delivery.'
        });
        return;
    }
    setScanResult(null); // Clear previous scan result

    try {
        await Html5Qrcode.getCameras();
        const scanner = new Html5Qrcode('reader');
        qrScannerRef.current = scanner;
        
        await scanner.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            useBarCodeDetectorIfSupported: true,
          },
          onScanSuccess,
          onScanFailure
        );
        setIsScanning(true);
    } catch(err) {
        toast({
            variant: 'destructive',
            title: 'Camera Error',
            description: 'Could not start camera. Please ensure permissions are granted and no other app is using it.',
        });
        console.error(err);
    }
  };

  const stopScan = () => {
    if (qrScannerRef.current && qrScannerRef.current.getState() === Html5QrcodeScannerState.SCANNING) {
      qrScannerRef.current.stop()
        .then(() => setIsScanning(false))
        .catch(err => {
            console.error("Error stopping the scanner: ", err);
            // Even if there's an error, we should update the UI state
            setIsScanning(false);
        });
    } else {
       setIsScanning(false);
    }
  };

  const isActionDisabled = isScanning || isProcessing;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Scanner Control</CardTitle>
          <CardDescription>Configure and operate the QR code scanner.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Scan Type</label>
            <Select 
                value={scanType} 
                onValueChange={(value) => setScanType(value as 'delivery' | 'return')}
                disabled={isActionDisabled}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select scan type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="delivery">Delivery Scan</SelectItem>
                <SelectItem value="return">Return Scan</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {scanType === 'delivery' && (
            <div className="space-y-2">
                <label htmlFor="customer-id" className="text-sm font-medium">Customer ID</label>
                <Input 
                    id="customer-id"
                    placeholder="Enter Customer ID (e.g., CUST-001)" 
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    disabled={isActionDisabled}
                />
            </div>
          )}
          
          <div>
            {!isScanning ? (
              <Button onClick={startScan} className="w-full" disabled={isProcessing}>
                {isProcessing ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Camera className="mr-2 h-4 w-4" />
                )}
                {isProcessing ? 'Processing...' : 'Start Scanning'}
              </Button>
            ) : (
              <Button onClick={stopScan} variant="destructive" className="w-full">
                <Camera className="mr-2 h-4 w-4" /> Stop Scanning
              </Button>
            )}
          </div>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Scanner Instructions</AlertTitle>
            <AlertDescription>
              Point your device's camera at a jar's QR code. The scanner will automatically detect and process it.
            </AlertDescription>
          </Alert>

        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Scanner View</CardTitle>
           <CardDescription>The camera feed will appear below when scanning is active.</CardDescription>
        </CardHeader>
        <CardContent>
          <div id="reader" className="w-full aspect-video rounded-md bg-muted flex items-center justify-center">
            {!isScanning && (
                <div className="text-center text-muted-foreground">
                    <QrCode className="mx-auto h-12 w-12" />
                    <p>Camera is off. Click "Start Scanning" to begin.</p>
                </div>
            )}
          </div>
           {scanResult && (
             <Alert className="mt-4">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Last Scan Result</AlertTitle>
                <AlertDescription className="font-mono">{scanResult}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
