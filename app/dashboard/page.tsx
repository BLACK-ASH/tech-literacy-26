import { Button, Card, Input } from "@/components/ui";

export default function DashboardPage() {
  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Player Dashboard</h1>
      <Card>
        <p className="mb-4 text-text-secondary">Foundation shell. Components render correctly.</p>
        <div className="flex gap-2">
          <Input placeholder="Player name" />
          <Button>Save</Button>
        </div>
      </Card>
    </main>
  );
}