"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { handlePredictCongestion } from '@/lib/actions';
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { AlertTriangle } from 'lucide-react';
import type { PredictCongestionOutput } from '@/lib/types';
import { defaultCongestionData } from '@/lib/data';

const formSchema = z.object({
  historicalData: z
    .string()
    .min(10, 'Please provide more detailed historical data.'),
  currentEvents: z.string(),
  realTimeSensorInput: z
    .string()
    .min(10, 'Please provide more detailed sensor data.'),
});

type CongestionFormProps = {
  onCongestionResponse: (data: PredictCongestionOutput) => void;
};

export function CongestionForm({ onCongestionResponse }: CongestionFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultCongestionData,
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      const result = await handlePredictCongestion(values);
      onCongestionResponse(result);
      toast({
        title: 'Congestion Prediction Updated',
        description: `Predicted level: ${result.congestionLevel}.`,
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error Predicting Congestion',
        description:
          error instanceof Error ? error.message : 'An unknown error occurred.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AccordionItem value="congestion">
      <AccordionTrigger className="px-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4" />
          Congestion Prediction
        </div>
      </AccordionTrigger>
      <AccordionContent className="px-2">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="historicalData"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Historical Data</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Friday afternoons see 50% more traffic..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="realTimeSensorInput"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Real-time Sensor Input</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Volume at 80% capacity, speed dropped by 15%..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="currentEvents"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Events (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Sporting event at 7 PM..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Predicting...' : 'Predict Congestion'}
            </Button>
          </form>
        </Form>
      </AccordionContent>
    </AccordionItem>
  );
}
