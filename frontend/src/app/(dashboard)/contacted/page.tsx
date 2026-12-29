import { LeadsWorkspace } from "@/components/leads/LeadsWorkspace"

export default function ContactedPage() {
  return (
    <LeadsWorkspace
      title="Contacted Leads"
      description="Businesses you have already reached out to via phone, WhatsApp, email, or in person."
      fixedStatus="contacted"
    />
  )
}
