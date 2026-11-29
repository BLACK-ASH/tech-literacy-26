import { Card } from "@/components/ui";

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="mb-6 text-3xl font-bold">Contact</h1>
      <Card>
        <p className="text-text-secondary">
          For event queries, contact the organizing committee at the college.
        </p>
      </Card>
    </main>
  );
}