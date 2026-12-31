"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { SignupInput, SignupSchema } from "@/lib/schemas";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";

export function SignupForm() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);

    const form = useForm<SignupInput>({
        resolver: zodResolver(SignupSchema),
        defaultValues: {
            company_name: "",
            name: "",
            email: "",
            mobile: "",
            password: "",
            confirm_password: "",
        },
    });

    async function onSubmit(data: SignupInput) {
        setIsLoading(true);

        try {
            await apiClient.post("/auth/register", {
                company_name: data.company_name,
                name: data.name,
                email: data.email,
                mobile: data.mobile || "",
                password: data.password,
            });

            // The account now exists; sign in with the same credentials so the
            // new admin lands directly in their dashboard.
            const result = await signIn("credentials", {
                redirect: false,
                email: data.email,
                password: data.password,
            });

            if (result?.error) {
                toast.success("Account created!", {
                    description: "Please sign in with your new credentials.",
                });
                router.push("/");
                return;
            }

            toast.success("Welcome to Ebusiness!", {
                description: "Your workspace is ready. Redirecting...",
            });
            router.push("/dashboard");
            router.refresh();
        } catch (error: unknown) {
            const data = (
                error as { response?: { data?: { error?: string } } }
            )?.response?.data;
            const message =
                data?.error || "Unable to create your account. Please try again.";
            toast.error("Sign up failed", { description: message });
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="company_name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Company Name</FormLabel>
                            <FormControl>
                                <Input
                                    placeholder="Acme Corp"
                                    autoComplete="organization"
                                    className="h-10 rounded-xl text-foreground placeholder:text-muted-foreground"
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Full Name</FormLabel>
                            <FormControl>
                                <Input
                                    placeholder="Jane Doe"
                                    autoComplete="name"
                                    className="h-10 rounded-xl text-foreground placeholder:text-muted-foreground"
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Work Email</FormLabel>
                            <FormControl>
                                <Input
                                    type="email"
                                    placeholder="name@company.com"
                                    autoComplete="email"
                                    className="h-10 rounded-xl text-foreground placeholder:text-muted-foreground"
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="mobile"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Mobile (optional)</FormLabel>
                            <FormControl>
                                <Input
                                    type="tel"
                                    placeholder="+1234567890"
                                    autoComplete="tel"
                                    className="h-10 rounded-xl text-foreground placeholder:text-muted-foreground"
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                                <Input
                                    type="password"
                                    placeholder="At least 6 characters"
                                    autoComplete="new-password"
                                    className="h-10 rounded-xl text-foreground placeholder:text-muted-foreground"
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="confirm_password"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Confirm Password</FormLabel>
                            <FormControl>
                                <Input
                                    type="password"
                                    placeholder="••••••••"
                                    autoComplete="new-password"
                                    className="h-10 rounded-xl text-foreground placeholder:text-muted-foreground"
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button
                    type="submit"
                    className="h-10 w-full rounded-xl text-[15px] font-medium"
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Creating your workspace...
                        </>
                    ) : (
                        "Create Account"
                    )}
                </Button>
                <p className="text-center text-sm text-muted-foreground">
                    Already have an account?{" "}
                    <Link
                        href="/"
                        className="font-medium text-foreground underline-offset-4 hover:underline"
                    >
                        Sign in
                    </Link>
                </p>
            </form>
        </Form>
    );
}
