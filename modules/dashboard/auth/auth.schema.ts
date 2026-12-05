import { z } from 'zod';

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, 'Nama pengguna wajib diisi.')
    .max(100, 'Nama pengguna maksimal 100 karakter.'),
  password: z
    .string()
    .min(1, 'Kata sandi wajib diisi.')
    .max(128, 'Kata sandi maksimal 128 karakter.'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
