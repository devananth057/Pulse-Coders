import { redirect } from 'next/navigation';

export default async function DepartmentIndex({
  params,
}: {
  params: Promise<{ department: string }>;
}) {
  const { department } = await params;
  redirect(`/dept/${department}/dashboard`);
}
