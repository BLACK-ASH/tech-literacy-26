import { Card } from "@/components/ui";

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="mb-6 text-3xl font-bold">About</h1>
      <Card>
        <p className="text-text-secondary">
          TECH LITERACY DAY is a college event celebrating technology, creativity
          and problem solving. This platform manages registrations, teams and the
          Digital Arena.
        </p>
      </Card>
    </main>
  );
}