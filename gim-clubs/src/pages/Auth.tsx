import { useNavigate } from "react-router-dom";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export default function AuthPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [batch, setBatch] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) navigate("/dashboard");
  }, [user, navigate]);

  async function signIn(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    navigate("/dashboard");
  }

  async function signUp(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: { full_name: fullName },
      },
    });
    if (!error) {
      const { data } = await supabase.auth.getUser();
      if (data.user && batch) {
        await supabase.from("profiles").update({ batch }).eq("id", data.user.id);
      }
    }
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Account created. Welcome to GIM Clubs!");
  }

  async function google() {
    // Requires the Google provider to be configured in your Supabase project's
    // Authentication settings, with this site's URL added under redirect URLs.
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    if (error) {
      toast.error("Google sign-in failed. Try email instead.");
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16">
      <h1 className="text-3xl font-bold">Welcome to GIM Clubs</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Sign in to register for events and start earning participation points.
      </p>

      <Tabs defaultValue="signin" className="mt-8">
        <TabsList className="w-full">
          <TabsTrigger value="signin" className="flex-1">
            Sign in
          </TabsTrigger>
          <TabsTrigger value="signup" className="flex-1">
            Create account
          </TabsTrigger>
        </TabsList>

        <TabsContent value="signin">
          <form onSubmit={signIn} className="mt-6 space-y-4">
            <Field id="email" label="Email" type="email" value={email} onChange={setEmail} />
            <Field
              id="password"
              label="Password"
              type="password"
              value={password}
              onChange={setPassword}
            />
            <Button type="submit" className="w-full" disabled={busy}>
              Sign in
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="signup">
          <form onSubmit={signUp} className="mt-6 space-y-4">
            <Field id="name" label="Full name" value={fullName} onChange={setFullName} />
            <Field
              id="batch"
              label="Batch (e.g. PGDM 2026-28)"
              value={batch}
              onChange={setBatch}
              required={false}
            />
            <Field id="email2" label="Email" type="email" value={email} onChange={setEmail} />
            <Field
              id="password2"
              label="Password"
              type="password"
              value={password}
              onChange={setPassword}
            />
            <Button type="submit" className="w-full" disabled={busy}>
              Create account
            </Button>
          </form>
        </TabsContent>
      </Tabs>

      <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wider text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
      </div>

      <Button variant="outline" onClick={google} className="w-full">
        Continue with Google
      </Button>
    </div>
  );
}

function Field({
  id,
  label,
  type = "text",
  value,
  onChange,
  required = true,
}: {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
