"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { register } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import { Home } from "lucide-react";

export default function RegisterPage() {
  const [state, action, isPending] = useActionState(register, null);
  const t = useTranslations("auth");

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-blue-50 px-4">
      <Link
        href="/"
        className="flex items-center gap-2 mb-8 text-blue-700 hover:text-blue-900 transition-colors"
      >
        <Home className="w-5 h-5" />
        <span className="font-semibold text-lg">Habita+</span>
      </Link>

      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{t("register_title")}</CardTitle>
          <CardDescription>
            {t("register_desc")}
          </CardDescription>
        </CardHeader>

        <form action={action}>
          <CardContent className="space-y-4">
            {state?.error && (
              <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {state.error}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="name">{t("name_label")}</Label>
              <Input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                placeholder={t("name_label")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">{t("email_inst_label")}</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder={t("email_inst_placeholder")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">{t("password_label")}</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                placeholder={t("password_new_placeholder")}
              />
            </div>

            <p className="text-xs text-muted-foreground">
              {t("register_note")}
            </p>
          </CardContent>

          <CardFooter className="flex flex-col gap-3">
            <Button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700"
              disabled={isPending}
            >
              {isPending ? t("creating_account") : t("register_btn")}
            </Button>

            <p className="text-sm text-muted-foreground text-center">
              {t("has_account")}{" "}
              <Link
                href="/login"
                className="text-blue-600 hover:underline font-medium"
              >
                {t("login_link")}
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
