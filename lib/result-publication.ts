type ResultPublicationDeps = {
  prisma: {
    result: {
      findUnique: (args: { where: { id: string } }) => Promise<{ id: string } | null>;
      update: (args: {
        where: { id: string };
        data: {
          status: string;
          reviewedBy: string;
          reviewedAt: Date;
          publishedAt: Date | null;
        };
      }) => Promise<unknown>;
    };
  };
  adminId: string;
  auditLog: (actorId: string, action: string, entityType: string, entityId: string, payload?: unknown) => Promise<unknown>;
  revalidatePath: (path: string) => void;
  id: string;
  publish: boolean;
};

export async function setResultPublication({
  prisma,
  adminId,
  auditLog,
  revalidatePath,
  id,
  publish,
}: ResultPublicationDeps): Promise<void> {
  if (!id) throw new Error("id required");

  const result = await prisma.result.findUnique({ where: { id } });
  if (!result) throw new Error("Result not found");

  const now = new Date();
  await prisma.result.update({
    where: { id },
    data: {
      status: publish ? "published" : "reviewed",
      reviewedBy: adminId,
      reviewedAt: now,
      publishedAt: publish ? now : null,
    },
  });
  await auditLog(adminId, publish ? "result.publish" : "result.unpublish", "Result", id, { published: publish });
  revalidatePath("/admin/results");
}
