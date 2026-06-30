"use client"

import * as React from "react"
import { useActionState, startTransition } from "react"
import { signInWithGithub, signInWithGoogle, signInWithCredentials } from "@/app/actions/auth-actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, Github, Mail } from "lucide-react"

export default function SignInPage() {
  const [state, action, isPending] = useActionState(signInWithCredentials, null)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    startTransition(() => {
      action(formData)
    })
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-radial from-neutral-900 via-neutral-950 to-black px-4 py-12 text-white">
      {/* Background Mesh Orbs */}
      <div className="absolute top-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />

      <div className="z-10 w-full max-w-md space-y-6">
        <div className="flex flex-col items-center space-y-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-[0_0_20px_rgba(var(--primary),0.2)] animate-pulse">
            <Shield className="h-6 w-6" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-neutral-200 to-neutral-400 bg-clip-text text-transparent">
            Community Hero
          </h1>
          <p className="text-sm text-neutral-400">
            AI-Powered Hyperlocal Problem Solver
          </p>
        </div>

        <Card className="border-neutral-800 bg-neutral-900/60 backdrop-blur-xl shadow-2xl">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl text-center font-bold text-white">
              Welcome back
            </CardTitle>
            <CardDescription className="text-neutral-400 text-center">
              Choose your preferred sign in method
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                className="border-neutral-800 bg-neutral-950 text-white hover:bg-neutral-800 hover:text-white"
                onClick={() => startTransition(() => signInWithGoogle())}
              >
                <svg className="mr-2 h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                Google
              </Button>
              <Button
                variant="outline"
                className="border-neutral-800 bg-neutral-950 text-white hover:bg-neutral-800 hover:text-white"
                onClick={() => startTransition(() => signInWithGithub())}
              >
                <Github className="mr-2 h-4 w-4" />
                GitHub
              </Button>
            </div>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-neutral-800"></div>
              <span className="flex-shrink mx-4 text-neutral-500 text-xs uppercase">
                Or Dev Environment
              </span>
              <div className="flex-grow border-t border-neutral-800"></div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {state?.error && (
                <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-xs text-red-400">
                  {state.error}
                </div>
              )}
              <div className="grid gap-2">
                <Label htmlFor="email" className="text-xs font-semibold text-neutral-300">
                  Email address
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@example.com"
                  required
                  className="border-neutral-800 bg-neutral-950 text-white placeholder-neutral-600 focus-visible:ring-primary"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="role" className="text-xs font-semibold text-neutral-300">
                  Select Role (Dev Only)
                </Label>
                <Select name="role" defaultValue="CITIZEN">
                  <SelectTrigger className="border-neutral-800 bg-neutral-950 text-white">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent className="border-neutral-800 bg-neutral-950 text-white">
                    <SelectItem value="CITIZEN">Citizen</SelectItem>
                    <SelectItem value="MODERATOR">Moderator</SelectItem>
                    <SelectItem value="AUTHORITY">City Authority</SelectItem>
                    <SelectItem value="ADMIN">System Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="submit"
                disabled={isPending}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
              >
                {isPending ? "Signing In..." : "Sign In as Dev User"}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col space-y-2 text-center text-xs text-neutral-500">
            <p>
              By signing in, you agree to our terms of service and community guidelines.
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
