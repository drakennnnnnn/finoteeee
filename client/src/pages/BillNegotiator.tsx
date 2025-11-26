import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, Download, Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const negotiationTemplates = [
  {
    id: "wifi",
    provider: "Jio Fiber / Airtel / ACT",
    current: "₹999/month",
    savings: "₹200-300/month",
    template: `Dear ${"{Provider}"},\n\nI'm a loyal customer for 2 years but considering switching to competitor plans.\nYour plan: ${"{Current}"}\nCompetitor: ₹799 with faster speeds.\n\nCan you match or beat this? I'd like to stay.\n\nThank you,\nRegards`,
    success: "65%"
  },
  {
    id: "mobile",
    provider: "Jio / Airtel / VI",
    current: "₹499-999/month",
    savings: "₹100-250/month",
    template: `Hi,\n\nI've been your customer but found better plans elsewhere.\nMy plan: ${"{Current}"}\nCompetitor: ₹399 with unlimited data + calls.\n\nCan you offer a loyalty discount?\nI prefer staying with you.\n\nThanks`,
    success: "72%"
  },
  {
    id: "insurance",
    provider: "ICICI / HDFC / Bajaj",
    current: "₹2000-5000/month",
    savings: "₹300-800/month",
    template: `Hello,\n\nRenewing my policy soon. Got quotes from competitors 20-25% lower.\n\nMy current premium: ${"{Current}"}\nCompetitor quote: 20% less\n\nWilling to stay if you match. Can we discuss?\n\nRegards`,
    success: "58%"
  },
  {
    id: "broadband",
    provider: "ACT / Airtel / BSNL",
    current: "₹799-1500/month",
    savings: "₹150-400/month",
    template: `Hi,\n\nLooking to switch due to better offers from competitors.\n\nYour plan: ${"{Current}"}\nAlternative: ₹599 with 100Mbps.\n\nI've been with you for years. Can you retain me?\n\nThanks`,
    success: "68%"
  },
  {
    id: "credit_card",
    provider: "ICICI / HDFC / Axis",
    current: "₹2500/year (annual fee)",
    savings: "₹2500/year",
    template: `Hello,\n\nI have been a good customer with no defaults. Other banks waive annual fees for my profile.\n\nCurrent fee: ${"{Current}"}\nCompetitor: Fee waived\n\nCan you waive my fee or offer cashback?\n\nThanks`,
    success: "75%"
  }
];

export default function BillNegotiator() {
  const { toast } = useToast();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied to clipboard!" });
  };

  const downloadTemplate = (template: typeof negotiationTemplates[0]) => {
    const content = `Bill Negotiation Template\n\nProvider: ${template.provider}\nCurrent Plan: ${template.current}\nPotential Savings: ${template.savings}\n\n${template.template}`;
    const element = document.createElement("a");
    element.setAttribute("href", `data:text/plain;charset=utf-8,${encodeURIComponent(content)}`);
    element.setAttribute("download", `negotiate-${template.id}.txt`);
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast({ title: "Template downloaded!" });
  };

  const totalSavings = ["200-300", "100-250", "300-800", "150-400", "2500"].reduce((acc, range) => {
    const avg = (parseInt(range.split("-")[0]) + parseInt(range.split("-")[1])) / 2;
    return acc + avg;
  }, 0);

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-bill-negotiator">Bill Negotiator</h1>
        <p className="text-muted-foreground mt-2">Save money by negotiating your recurring bills</p>
      </div>

      <Card className="border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950">
        <CardContent className="pt-6">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-muted-foreground">Potential Monthly Savings</p>
              <p className="text-3xl font-bold">₹{Math.round(totalSavings).toLocaleString()}</p>
              <p className="text-xs text-muted-foreground mt-1">By negotiating all 5 bills</p>
            </div>
            <Badge className="text-lg px-4 py-2 bg-green-600">65-75% Success Rate</Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {negotiationTemplates.map((template) => (
          <Card key={template.id} data-testid={`card-bill-${template.id}`} className="cursor-pointer hover-elevate">
            <CardHeader onClick={() => setExpandedId(expandedId === template.id ? null : template.id)}>
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <CardTitle className="text-lg">{template.provider}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">{template.current}</p>
                </div>
                <div className="text-right">
                  <Badge variant="outline" className="bg-green-50 dark:bg-green-950">Save {template.savings}</Badge>
                  <p className="text-xs text-muted-foreground mt-2">{template.success} success rate</p>
                </div>
              </div>
            </CardHeader>
            
            {expandedId === template.id && (
              <CardContent className="space-y-4 border-t pt-4">
                <div className="bg-muted p-4 rounded-lg whitespace-pre-wrap text-sm font-mono">
                  {template.template}
                </div>
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => copyToClipboard(template.template)}
                    data-testid={`button-copy-${template.id}`}
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => downloadTemplate(template)}
                    data-testid={`button-download-${template.id}`}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>How to Use These Templates</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <ol className="space-y-2 list-decimal list-inside">
            <li>Call or email your provider with the template</li>
            <li>Mention you're considering switching</li>
            <li>Reference competitor offers (search online for current rates)</li>
            <li>Stay polite but firm</li>
            <li>Ask for loyalty discount or service upgrade</li>
          </ol>
          <p className="text-muted-foreground mt-4">
            🎯 Pro Tip: Negotiate before your renewal date. Most providers offer discounts to retain customers.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
