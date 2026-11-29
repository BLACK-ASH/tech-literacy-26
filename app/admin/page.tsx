import { Card } from "@/components/ui";

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Admin Panel</h1>
      <Card>
        <p className="text-text-secondary">Admin foundation shell. Role protection will be added.</p>
      </Card>
    </main>
  );
}