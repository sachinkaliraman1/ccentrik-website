type Detail = {
  headline: [string, string]; intro: string; audience: string;
  workflowTitle: [string, string]; workflowIntro: string;
  workflow: { title: string; text: string; detail: string }[];
  overviewTitle: [string, string]; overviewIntro: string;
  facts: { title: string; text: string }[]; cta: string;
};

export const productDetails: Record<string, Detail> = {
  "sales-crm": {
    headline: ["Keep the next", "conversation in view."],
    intro: "Leads, deals and customer history in one place. Give your sales team a clear view of who to follow up with and what comes next.",
    audience: "For sales teams, business development and account managers.",
    workflowTitle: ["From a first enquiry", "to a customer."],
    workflowIntro: "Keep the conversation and the deal together as the relationship develops.",
    workflow: [
      { detail: "Leads & contacts", title: "Start with the conversation.", text: "Keep contact details and enquiry history together. Give each lead an owner so someone knows to follow up." },
      { detail: "Deals & pipeline", title: "See where each deal stands.", text: "Move opportunities through the pipeline with a value, a stage and a next step. Review the details before the next call." },
      { detail: "Quotes & follow-ups", title: "Keep the proposal moving.", text: "Track quotes alongside your deals. Keep follow-ups in view while customers review pricing and discuss the details." },
      { detail: "Customers & accounts", title: "Continue after the sale.", text: "Keep the customer’s history when a deal closes. Follow renewals and new opportunities with the context already in place." },
    ],
    overviewTitle: ["Know where to", "focus today."],
    overviewIntro: "Bring active opportunities, recent activity and upcoming follow-ups into the same view.",
    facts: [
      { title: "What’s in the pipeline", text: "Open deals, their stages and their value, so you can review the opportunities your team is working on." },
      { title: "Who needs a follow-up", text: "Upcoming calls, tasks and proposals that need a response." },
      { title: "How sales are developing", text: "Won deals and revenue trends to help your team plan the next conversation." },
    ],
    cta: "Tell us how your team sells. We’ll walk you through the product.",
  },
  itsm: {
    headline: ["A clear path", "from request to resolution."],
    intro: "Give every IT request an owner, a priority and a place to track progress. Keep your support team and the people they help on the same page.",
    audience: "For IT support teams, service desks and operations managers.",
    workflowTitle: ["From a reported issue", "to a working day."],
    workflowIntro: "Keep the request, the work and the answer connected from start to finish.",
    workflow: [
      { detail: "Requests & incidents", title: "Give the issue a place.", text: "Bring requests from email, portal and chat into a ticket queue. Keep the issue and its details together." },
      { detail: "Priority & ownership", title: "Get it to the right person.", text: "Categorise the request, set its priority and assign an owner. Make the next action clear to the team." },
      { detail: "Updates & resolution", title: "Keep the work moving.", text: "Follow ticket progress, share updates and watch response deadlines while the team works towards a resolution." },
      { detail: "Knowledge & improvement", title: "Keep the answer for next time.", text: "Record the resolution and build a useful knowledge base. Review recurring issues to understand where more work is needed." },
    ],
    overviewTitle: ["See the queue.", "Plan the work."],
    overviewIntro: "A view of open requests, response deadlines and the work already assigned to your team.",
    facts: [
      { title: "What needs attention", text: "Open tickets, their priorities and requests due today, so the team can decide what to handle next." },
      { title: "Who’s working on what", text: "Assigned tickets and team workload, with a clear owner for each request." },
      { title: "How the service is performing", text: "Resolution trends and SLA reports to review response times and spot recurring delays." },
    ],
    cta: "Tell us how your service desk works. We’ll walk you through the product.",
  },
};
