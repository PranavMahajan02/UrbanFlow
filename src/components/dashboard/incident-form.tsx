"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { handleDetectIncident } from '@/lib/actions';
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
import { TrafficCone } from 'lucide-react';
import type { IncidentDetectionOutput } from '@/lib/types';
import { defaultIncidentData } from '@/lib/data';

const formSchema = z.object({
  sensorData: z.string().min(10, 'Please provide more detailed sensor data.'),
  historicalData: z
    .string()
    .min(10, 'Please provide more detailed historical data.'),
  currentEvents: z.string(),
});

type IncidentFormProps = {
  onIncidentResponse: (data: IncidentDetectionOutput) => void;
};

export function IncidentForm({ onIncidentResponse }: IncidentFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultIncidentData,
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      const result = await handleDetectIncident(values);
      if (result.incidentDetected) {
        onIncidentResponse(result);
        toast({
          title: 'Incident Detected!',
          description: `Type: ${result.incidentType} at ${result.location}.`,
        });
      } else {
        toast({
          title: 'No Incident Detected',
          description:
            'The system did not detect any incidents based on the provided data.',
        });
        onIncidentResponse(result);
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error Detecting Incident',
        description:
          error instanceof Error ? error.message : 'An unknown error occurred.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AccordionItem value="incident">
      <AccordionTrigger className="px-2">
        <div className="flex items-center gap-2">
          <TrafficCone className="h-4 w-4" />
          Incident Detection
        </div>
      </AccordionTrigger>
      <AccordionContent className="px-2">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="sensorData"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sensor Data</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Location: Main St &amp; 1st Ave, Speed: 10mph, Density: 90%"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="historicalData"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Historical Data</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Frequent accidents at this intersection during rush hour..."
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
                      placeholder="e.g., Road construction on 1st Ave..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Analyzing...' : 'Detect Incident'}
            </Button>
          </form>
        </Form>
      </AccordionContent>
    </AccordionItem>
  );
}
