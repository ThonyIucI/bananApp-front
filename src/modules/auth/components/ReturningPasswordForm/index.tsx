'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginFormValues } from '../../schemas/login.schema';
import { useLogin } from '../../hooks/useLogin';
import { Input } from '@/@common/components/form/Input';
import { FormFieldset } from '@/@common/components/form/FormFieldset';
import { Button } from '@/components/ui/button';

interface ReturningPasswordFormProps {
  email: string;
}

/**
 * Password-only login for the returning-user flow.
 * The email is locked because we already know it from the last-user cache.
 */
const ReturningPasswordForm = ({ email }: ReturningPasswordFormProps) => {
  const { login, isPending } = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email, password: '' },
  });

  return (
    <FormFieldset
      onSubmit={handleSubmit(login)}
      disabled={isPending}
      noValidate
      suppressHydrationWarning
      className="w-full"
      style={{ touchAction: 'manipulation' }}
    >
      <input type="hidden" autoComplete="username" value={email} {...register('email')} />
      <div className="flex flex-col gap-2">
        <label htmlFor="password" className="text-sm font-semibold text-slate-700">
          Contraseña
        </label>
        <Input
          type="password"
          autoComplete="current-password"
          placeholder="Tu contraseña"
          error={errors.password?.message}
          disabled={isPending}
          {...register('password')}
        />
      </div>
      <Button
        type="submit"
        size="lg"
        isLoading={isPending}
        className="h-12 w-full bg-[#27ae60] font-bold text-white hover:bg-[#219a52]"
      >
        {isPending ? 'Ingresando…' : 'Continuar'}
      </Button>
    </FormFieldset>
  );
};

export default ReturningPasswordForm;
