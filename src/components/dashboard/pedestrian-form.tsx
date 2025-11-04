"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { handleAccommodatePedestrian } from '@/lib/actions';
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Users } from 'lucide-react';
import type { IncorporatePedestrianAndTransitOutput } from '@/lib/types';
import { defaultPedestrianData } from '@/lib/data';

const formSchema = z.object({
  pedestrianCrossingRequest: z.boolean(),
  publicTransportationSchedule: z
    .string()
    .min(10, 'Please provide more schedule details.'),
  currentSignalTimings: z.string().min(5, 'Please provide current signal timings.'),
  intersectionDescription: z.string().min(10, 'Please describe the intersection.'),
});

type PedestrianFormProps = {
  onPedestrianResponse: (data: IncorporatePedestrianAndTransitOutput) => void;
};

export function PedestrianForm({ onPedestrianResponse }: PedestrianFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultPedestrianData,
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      const result = await handleAccommodatePedestrian(values);
      onPedestrianResponse(result);
      toast({
        title: 'Signal Timings Adjusted',
        description: 'Timings updated for pedestrians and public transit.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error Adjusting Timings',
        description:
          error instanceof Error ? error.message : 'An unknown error occurred.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AccordionItem value="pedestrian">
      <AccordionTrigger className="px-2">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4" />
          <span className="sr-only sm:not-sr-only">Pedestrian &amp; Transit</span>
        </div>
      </AccordionTrigger>
      <AccordionContent className="px-2">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="pedestrianCrossingRequest"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                  <div className="space-y-0.5">
                    <FormLabel>Pedestrian Crossing</FormLabel>
                    <FormDescription>
                      Simulate a pedestrian request.
                    </FormDescription>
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
              name="publicTransportationSchedule"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Public Transit Schedule</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Bus #12 arrives in 2 minutes..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="intersectionDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Intersection Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Intersection near hospital..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="currentSignalTimings"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Signal Timings</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., N-S: 60s green..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Optimizing...' : 'Optimize Timings'}
            </Button>
          </form>
        </Form>
      </AccordionContent>
    </AccordionItem>
  );
}
