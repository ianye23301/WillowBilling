
// This schema takes all information that is in the log as well as in the claim. This is because we are combining the two into one form for simplicity.
// const claimAndLogSchema = z.object({

//     // Claim Information
//     first_name: z.string(),
//     last_name: z.string(),
//     date_of_service: z.date(), 
//     payer: z.string().min(1, "Payer is required"),
//     provider: z.string().min(1, "Provider is required"),
//     charge: z.number().min(0, "Charge must be a non-negative number"),
  
  
//     // Log Information
//     timestamp: z.date(), 
//     note: z.string().optional(),
  
  
//     // Both Information
//     stage: z.enum(["superbill-received", "claim-submitted", "claim-rejected", "claim-denied", "claim-resubmitted", "claim-appealed", "claim-approved"], {
//       errorMap: () => ({ message: "Invalid action type" })
//     }),
//     stage_information: z.object({
//       approved_amount: z.number().optional(), 
//       reason: z.string().optional()
//     }).optional()
//   });
  
  

// {/* <FormField
// control={form.control}
// name="stage"
// render={({ field }) => (
//   <FormItem className = "col-span-3">
//     <FormLabel>Action</FormLabel>
//     <Select 
//       onValueChange={(value) => {
//         field.onChange(value)
//         setShowResponseFields(value === 'claim-denied' || value === 'claim-rejected' || value === "claim-approved")
//       }} 
//       value={field.value}
//       defaultValue={field.value}
//     >
//       <FormControl>
//         <SelectTrigger>
//           <SelectValue placeholder="Select an action" />
          
//         </SelectTrigger>
//       </FormControl>
//       <SelectContent>

//         {/* These are the mapped actions from the 'stage' field. */}
//         <SelectItem value="superbill-received">Superbill Received</SelectItem>
//         <SelectItem value="claim-submitted">Claim Submitted</SelectItem>
//         <SelectItem value="claim-rejected">Claim Rejected</SelectItem>
//         <SelectItem value="claim-denied">Claim Denied</SelectItem>
//         <SelectItem value="claim-resubmitted">Claim Resubmitted</SelectItem>
//         <SelectItem value="claim-appealed">Claim Appealed</SelectItem>
//         <SelectItem value="claim-approved">Claim Approved</SelectItem>
//       </SelectContent>
//     </Select>
//     <FormMessage />
//   </FormItem>
// )}
// />
// <FormField
// control={form.control}
// name="payer"
// render={({ field }) => (
//   <FormItem>
//     <FormLabel>Payer</FormLabel>
//     <Select
// onValueChange={field.onChange}
// value={field.value}
// defaultValue={field.value}
// >
//       <FormControl>
//         <SelectTrigger>
//           <SelectValue placeholder="Select a payer" />
//         </SelectTrigger>
//       </FormControl>
//       <SelectContent>
//         <SelectItem value="Aetna">Aetna</SelectItem>
//         <SelectItem value="Anthem">Anthem</SelectItem>
//         <SelectItem value="Health Plan of San Mateo">Health Plan of San Mateo</SelectItem>
//       </SelectContent>
//     </Select>
//     <FormMessage />
//   </FormItem>
// )}
// />
// <FormField
// control={form.control}
// name="charge"
// render={({ field }) => (
//   <FormItem className = "col-span-1">
//     <FormLabel>Charge ($)</FormLabel>
//     <FormControl>
//       <Input type="number" {...field} onChange={e => field.onChange(parseFloat(e.target.value))} />
//     </FormControl>
//     <FormMessage />
//   </FormItem>
// )}
// />
//           <FormField
// control={form.control}
// name="date_of_service"
// render={({ field }) => (
//   <FormItem className="col-span-1">
//     <FormLabel>Date of Service</FormLabel>
//     <FormControl>
//       <Popover>
//         <PopoverTrigger asChild>
//           <Button
//             variant={"outline"}
//             className={cn(
//               "w-full justify-start text-left font-normal",
//               !field.value && "text-muted-foreground"
//             )}
//           >
//             <CalendarIcon className="mr-2 h-4 w-4" />
//             {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
//           </Button>
//         </PopoverTrigger>
//         <PopoverContent className="w-auto p-0" align="start">
//           <Calendar
//             mode="single"
//             selected={field.value}
//             onSelect={field.onChange}
//             initialFocus
//           />
//         </PopoverContent>
//       </Popover>
//     </FormControl>
//     <FormMessage />
//   </FormItem>
// )}
// />
// <FormField
// control={form.control}
// name="provider"
// render={({ field }) => (
//   <FormItem>
//     <FormLabel>Provider</FormLabel>
//     <FormControl>
//       <Input {...field} />
//     </FormControl>
//     <FormMessage />
//   </FormItem>
// )}
// />
// </div>
// {showResponseFields && (
// <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//   <Separator className = "col-span-2" />
// <FormField
//   control={form.control}
//   name="stage_information.reason"
//   render={({ field }) => (
//     <FormItem>
//       <FormLabel>Reason for Response</FormLabel>
//       <FormControl>
//       <Textarea {...field} placeholder = "Enter anything about why the response was given back."/>
//       </FormControl>
//       <FormMessage />
//     </FormItem>
//   )}
// />
// {(form.watch("stage") === "claim-approved") && (
// <FormField
// control={form.control} 
// name="stage_information.approved_amount"
// render={({ field }) => (
//   <FormItem className="col-span-2">
//     <FormLabel>Approved Amount</FormLabel>
//     <FormControl>
//       <div className="relative">
//         <span className="absolute left-3 top-1/2 transform -translate-y-1/2">$</span>
//         <Input
//           type="number"
//           {...field}
//           onChange={(e) => field.onChange(parseFloat(e.target.value))}
//           className="pl-6"
//         />
//       </div>
//     </FormControl>
//     <FormMessage />
//   </FormItem>
// )}
// />
// )}
// </div>
// )}
// <FormField
// control={form.control}
// name="note"
// render={({ field }) => (
// <FormItem>
//   <FormLabel>Overall Notes (Optional)</FormLabel>
//   <FormControl>
//     <Textarea {...field} />
//   </FormControl>
//   <FormMessage />
// </FormItem>
// )}
// /> */}