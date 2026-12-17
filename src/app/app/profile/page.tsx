"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut, Save, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import ThemeToggle from "@/components/ThemeToggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProfilePage() {
  const { user, logout, verifyPhone, refreshMe } = useAuth();
  const router = useRouter();
  const [addresses, setAddresses] = useState<Array<{ id: number; label?: string; address_line: string; city?: string; pin_code?: string; is_default?: boolean }>>([]);
  const [loadingAddr, setLoadingAddr] = useState(true);
  const [addrForm, setAddrForm] = useState({
    label: "Home",
    address_line: "",
    city: "",
    pin_code: "",
    is_default: true,
  });
  const [phone, setPhone] = useState(user?.phone || "");
  const [otp, setOtp] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(false);

  function loadAddresses() {
    setLoadingAddr(true);
    api
      .get("/addresses")
      .then((res) => setAddresses(res.data || []))
      .catch(() => setAddresses([]))
      .finally(() => setLoadingAddr(false));
  }

  useEffect(() => {
    loadAddresses();
  }, []);

  useEffect(() => {
    setPhone(user?.phone || "");
  }, [user?.phone]);

  async function saveAddress(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    setSaving(true);
    try {
      await api.post("/addresses", addrForm);
      setMsg("Address saved.");
      setAddrForm((f) => ({ ...f, address_line: "", city: "", pin_code: "" }));
      loadAddresses();
      refreshMe();
    } catch (error: unknown) {
      const ax = error as { response?: { data?: { message?: string } } };
      setMsg(ax.response?.data?.message || "Couldn’t save that address. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function submitOtp(e: FormEvent) {
    e.preventDefault();
    setErr("");
    setVerifying(true);
    try {
      await verifyPhone(phone, otp);
      setMsg("Phone verified.");
      setOtp("");
    } catch (error: unknown) {
      const ax = error as { response?: { data?: { message?: string } } };
      setErr(ax.response?.data?.message || "Invalid OTP.");
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Your profile</h1>
        <ThemeToggle />
      </div>
      <Card>
        <CardContent className="space-y-2 p-5">
          <p className="text-lg font-bold">{user?.name}</p>
          <p className="text-sm text-muted">{user?.email}</p>
          {user?.phone_verified_at ? (
            <Badge variant="success">
              <ShieldCheck className="mr-1 h-3 w-3" /> Phone verified
            </Badge>
          ) : (
            <Badge>Phone not verified yet</Badge>
          )}
          <Button
            variant="secondary"
            className="mt-2"
            onClick={async () => {
              await logout();
              router.replace("/login/");
            }}
          >
            <LogOut className="h-4 w-4" /> Sign out
          </Button>
        </CardContent>
      </Card>

      <h2 className="text-sm font-bold uppercase tracking-wide text-muted">Saved addresses</h2>
      {loadingAddr && <Skeleton className="h-24 w-full" />}
      {!loadingAddr &&
        addresses.map((a) => (
          <Card key={a.id}>
            <CardContent className="p-4">
              <p className="font-semibold">
                {a.label || "Address"}
                {a.is_default ? " · Default" : ""}
              </p>
              <p className="text-sm">{a.address_line}</p>
              <p className="text-sm text-muted">{[a.city, a.pin_code].filter(Boolean).join(" ")}</p>
            </CardContent>
          </Card>
        ))}

      <Card>
        <CardContent className="space-y-3 p-5">
          <form className="space-y-3" onSubmit={saveAddress}>
            <div>
              <Label>Name this address</Label>
              <Input value={addrForm.label} onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })} placeholder="Home, Office…" />
            </div>
            <div>
              <Label>Street address</Label>
              <Input required value={addrForm.address_line} onChange={(e) => setAddrForm({ ...addrForm, address_line: e.target.value })} />
            </div>
            <div>
              <Label>City</Label>
              <Input value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} />
            </div>
            <div>
              <Label>PIN code</Label>
              <Input value={addrForm.pin_code} onChange={(e) => setAddrForm({ ...addrForm, pin_code: e.target.value })} />
            </div>
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save address
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3 p-5">
          <h3 className="font-bold">Verify your phone</h3>
          <form className="space-y-3" onSubmit={submitOtp}>
            <div>
              <Label>Mobile number</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div>
              <Label>OTP code</Label>
              <Input value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter the code we sent" />
            </div>
            {err && <p className="text-sm text-danger">{err}</p>}
            <Button type="submit" disabled={verifying}>
              {verifying ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              Verify phone
            </Button>
          </form>
        </CardContent>
      </Card>
      {msg && <p className="text-sm text-success">{msg}</p>}
    </div>
  );
}
