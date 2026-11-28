import { z } from 'zod';

export const consultationFormSchema = z.object({
  customerName: z.string().min(2, 'Please enter your full name'),
  phone: z.string().min(10, 'Enter a valid 10-digit mobile number'),
  email: z.string().email('Enter a valid email address'),
  location: z.string().min(2, 'Please specify your city or locality'),
  propertyType: z.string().min(1, 'Select a property type'),
  projectType: z.string().min(1, 'Select a project category'),
  bedrooms: z.string().min(1, 'Select configuration / size'),
  estimatedBudget: z.number().min(50000, 'Minimum budget estimate is ₹50,000'),
  preferredVisitDate: z.string().min(1, 'Select a preferred consultation date'),
  requirements: z.string().min(8, 'Briefly share your space requirements'),
  notes: z.string().optional(),
});

export type ConsultationFormValues = z.infer<typeof consultationFormSchema>;

export const contactFormSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
  email: z.string().email('Valid email is required'),
  subject: z.string().min(3, 'Please enter a subject'),
  message: z.string().min(10, 'Please enter at least 10 characters'),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export const leadFormSchema = z.object({
  customerName: z.string().min(2, 'Customer name is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
  email: z.string().email('Valid email is required'),
  location: z.string().min(2, 'Location is required'),
  propertyType: z.string().min(1, 'Property type is required'),
  serviceRequirement: z.string().min(2, 'Service requirement is required'),
  estimatedBudget: z.number().min(10000, 'Enter an estimated budget'),
  source: z.enum(['Website', 'WhatsApp', 'Phone', 'Instagram', 'Facebook', 'Google', 'Referral', 'Walk-in']),
  assignedEmployeeId: z.string().min(1, 'Assign an executive'),
  followUpDate: z.string().min(1, 'Follow-up date is required'),
  notes: z.string().optional(),
});

export type LeadFormValues = z.infer<typeof leadFormSchema>;
