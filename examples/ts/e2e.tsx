// End-to-end: Zod (single source of truth) → typed fetch → TanStack Query → typed form.
import React from "react";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

export const User = z.object({
  id: z.string(),
  name: z.string().min(1),
  email: z.string().email(),
});
export type User = z.infer<typeof User>;

export async function getUser(id: string): Promise<User> {
  const res = await fetch(`/api/users/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`); // fetch does NOT reject on 404
  return User.parse(await res.json()); // validated at runtime → trusted at compile time
}

export function UserView({ id }: { id: string }) {
  const q = useQuery({ queryKey: ["user", id], queryFn: () => getUser(id) });
  if (q.isPending) return <p>…</p>;
  if (q.isError) return <p role="alert">{q.error instanceof Error ? q.error.message : "error"}</p>;
  return <p>{q.data.name} — {q.data.email}</p>; // q.data: User
}

const FormSchema = z.object({ name: z.string().min(1), email: z.string().email() });
type FormValues = z.infer<typeof FormSchema>;

export function EditUser({ onSave }: { onSave: (v: FormValues) => void }) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
  });
  return (
    <form onSubmit={handleSubmit(onSave)}>
      <input {...register("name")} placeholder="name" />
      {errors.name?.message && <span role="alert">{errors.name.message}</span>}
      <input {...register("email")} placeholder="email" />
      {errors.email?.message && <span role="alert">{errors.email.message}</span>}
      <button>Save</button>
    </form>
  );
}
