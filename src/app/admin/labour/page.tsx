"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

export default function Page() {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [sheet, setSheet] = useState<{
    employees: Array<{ id: number; name: string }>;
    attendance: Record<string, { status?: string; day_payable?: number }>;
    advances: Record<string, Array<{ amount: number }>>;
  } | null>(null);
  const [statusMap, setStatusMap] = useState<Record<number, string>>({});
  const [payMap, setPayMap] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  async function load(d = date) {
    setLoading(true);
    try {
      const res = await adminApi.labourSheet(d);
      setSheet(res);
      const sm: Record<number, string> = {};
      const pm: Record<number, string> = {};
      (res.employees || []).forEach((e: { id: number }) => {
        sm[e.id] = res.attendance?.[e.id]?.status || "present";
        pm[e.id] = String(res.payments?.[e.id]?.paid_amount ?? "");
      });
      setStatusMap(sm);
      setPayMap(pm);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(date);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  if (loading && !sheet) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Daily labour sheet</h1>
          <p className="text-sm text-muted">Attendance and day pay</p>
        </div>
        <Input type="date" className="w-auto" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      {msg && <p className="text-sm text-success">{msg}</p>}
      <Card>
        <CardContent className="space-y-3 p-5">
          <div className="flex gap-2">
            <Button
              onClick={async () => {
                await adminApi.saveAttendance({
                  work_date: date,
                  rows: (sheet?.employees || []).map((e) => ({
                    employee_id: e.id,
                    status: statusMap[e.id] || "absent",
                  })),
                });
                setMsg("Attendance saved.");
                load();
              }}
            >
              Save attendance
            </Button>
            <Button
              variant="secondary"
              onClick={async () => {
                await adminApi.nominatePay({
                  work_date: date,
                  rows: (sheet?.employees || []).map((e) => ({
                    employee_id: e.id,
                    paid_amount: Number(payMap[e.id] || 0),
                    payment_mode: "Cash",
                  })),
                });
                setMsg("Pay nominated.");
                load();
              }}
            >
              Nominate pay
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase text-muted">
                  <th className="py-2">Employee</th>
                  <th>Attendance</th>
                  <th>Payable</th>
                  <th>Paid</th>
                </tr>
              </thead>
              <tbody>
                {(sheet?.employees || []).map((e) => (
                  <tr key={e.id} className="border-b">
                    <td className="py-2 font-semibold">{e.name}</td>
                    <td>
                      <select
                        className="h-9 rounded-lg border px-2"
                        value={statusMap[e.id] || "present"}
                        onChange={(ev) => setStatusMap((m) => ({ ...m, [e.id]: ev.target.value }))}
                      >
                        <option value="present">Present</option>
                        <option value="half_day">Half day</option>
                        <option value="absent">Absent</option>
                      </select>
                    </td>
                    <td>₹{Number(sheet?.attendance?.[e.id]?.day_payable || 0).toFixed(2)}</td>
                    <td>
                      <Input
                        className="h-9 w-28"
                        type="number"
                        value={payMap[e.id] ?? ""}
                        onChange={(ev) => setPayMap((m) => ({ ...m, [e.id]: ev.target.value }))}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
