import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Users, ClipboardList, TrendingUp } from "lucide-react";
import { fetchEncounters, fetchPatients, fetchInvoices } from "@/lib/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default async function DashboardPage() {
  let activeEncounters = 0;
  let totalPatients = 0;
  let pendingInvoices = 0;
  let todayRevenue = 0;
  let encounters = [];

  try {
    const [fetchedEncounters, fetchedPatients, fetchedInvoices] = await Promise.all([
      fetchEncounters(),
      fetchPatients(),
      fetchInvoices()
    ]);
    
    encounters = fetchedEncounters;
    activeEncounters = fetchedEncounters.filter(e => e.status !== 'finished' && e.status !== 'cancelled').length;
    totalPatients = fetchedPatients.length;
    pendingInvoices = fetchedInvoices.filter(i => i.status === 'issued' || i.status === 'draft').length;
    todayRevenue = fetchedInvoices.filter(i => i.status === 'balanced' || i.status === 'issued').reduce((sum, inv) => sum + (inv.totalGross?.value || 0), 0);
  } catch (error) {
    console.error("Failed to load dashboard data:", error);
    // Display zeroes or mock values on error, or you could return an error UI.
  }

  return (
    <div className="p-8 space-y-8 animate-in fade-in zoom-in-95 duration-500">
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Overview Dashboard</h1>
        <p className="text-muted-foreground mt-2 text-lg">Hospital operational metrics and patient flow.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Encounters</CardTitle>
            <Activity className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{activeEncounters}</div>
            <p className="text-xs text-muted-foreground">In progress or arrived</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Registered</CardTitle>
            <Users className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalPatients}</div>
            <p className="text-xs text-muted-foreground">Patients in system</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Invoices</CardTitle>
            <ClipboardList className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{pendingInvoices}</div>
            <p className="text-xs text-muted-foreground">Awaiting payment</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today&apos;s Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">${todayRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Issued invoices</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 shadow-sm hover:shadow-md transition-shadow duration-300">
          <CardHeader>
            <CardTitle>Recent Encounters</CardTitle>
            <CardDescription>Patient flow in the last 24 hours.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Reason</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {encounters.length > 0 ? (
                  encounters.map((encounter) => (
                    <TableRow key={encounter.id} className="hover:bg-muted/50 transition-colors">
                      <TableCell className="font-medium">{encounter.subject?.display}</TableCell>
                      <TableCell>
                        <Badge variant={encounter.status === 'arrived' ? 'destructive' : encounter.status === 'in-progress' ? 'default' : 'secondary'} className="shadow-sm">
                          {encounter.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{encounter.class?.display || 'Unknown'}</TableCell>
                      <TableCell>{encounter.reasonCode?.[0]?.text || '-'}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                      No recent encounters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        
        <Card className="col-span-3 shadow-sm hover:shadow-md transition-shadow duration-300">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Shortcut to main modules.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             {/* Action buttons could go here */}
             <div className="p-4 border rounded-lg bg-muted/30 hover:bg-muted/60 transition-colors cursor-pointer text-sm font-medium">Register New Patient</div>
             <div className="p-4 border rounded-lg bg-muted/30 hover:bg-muted/60 transition-colors cursor-pointer text-sm font-medium">Create Encounter</div>
             <div className="p-4 border rounded-lg bg-muted/30 hover:bg-muted/60 transition-colors cursor-pointer text-sm font-medium">View Billing Reports</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
