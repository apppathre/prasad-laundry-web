"use client";

import { useEffect, useMemo, useState } from "react";
import { adminApi } from "@/lib/api";
import {
  AdminEmptyState,
  AdminPageHeader,
  AdminPager,
  AdminRecordCard,
  AdminSearchField,
  SerialBadge,
  matchesQuery,
  useAdminPager,
} from "@/components/admin/AdminListUi";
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
    payments?: Record<string, { paid_amount?: number }>;
  } | null>(null);
  const [statusMap, setStatusMap] = useState<Record<number, string>>({});
  const [payMap, setPayMap] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [query, setQuery] = useState("");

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

  const employees = useMemo(
    () => (sheet?.employees || []).filter((e) => matchesQuery(query, [e.name])),
    [sheet, query],
  );
  const pager = useAdminPager(employees, `${date}|${query}`);

  if (loading && !sheet) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="Daily labour sheet"
        sub="Attendance and day pay"
        count={employees.length}
        actions={<Input type="date" className="w-auto" value={date} onChange={(e) => setDate(e.target.value)} />}
      />
      {msg && <p className="text-sm text-success">{msg}</p>}

      <div className="flex flex-wrap gap-2">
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

      <AdminSearchField value={query} onChange={setQuery} placeholder="Search employee…" />

      {employees.length === 0 ? (
        <AdminEmptyState text={query ? "No employees match this search." : "No employees on this sheet."} />
      ) : (
        <>
          <div className="space-y-2 md:hidden">
            {pager.rows.map((e, i) => (
              <AdminRecordCard
                key={e.id}
                serial={pager.serial(i)}
                title={e.name}
                meta={`Payable ₹${Number(sheet?.attendance?.[e.id]?.day_payable || 0).toFixed(2)}`}
              >
                <div className="grid gap-2">
                  <select
                    className="h-11 rounded-xl border border-border bg-card px-2 text-sm"
                    value={statusMap[e.id] || "present"}
                    onChange={(ev) => setStatusMap((m) => ({ ...m, [e.id]: ev.target.value }))}
                  >
                    <option value="present">Present</option>
                    <option value="half_day">Half day</option>
                    <option value="absent">Absent</option>
                  </select>
                  <Input
                    type="number"
                    placeholder="Paid amount"
                    value={payMap[e.id] ?? ""}
                    onChange={(ev) => setPayMap((m) => ({ ...m, [e.id]: ev.target.value }))}
                  />
                </div>
              </AdminRecordCard>
            ))}
          </div>

          <Card className="hidden md:block">
            <CardContent className="overflow-x-auto p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-background/60 text-left text-xs uppercase text-muted">
                    <th className="px-4 py-3">S.No.</th>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Attendance</th>
                    <th className="px-4 py-3">Payable</th>
                    <th className="px-4 py-3">Paid</th>
                  </tr>
                </thead>
                <tbody>
                  {pager.rows.map((e, i) => (
                    <tr key={e.id} className="border-b last:border-0">
                      <td className="px-4 py-3">
                        <SerialBadge n={pager.serial(i)} />
                      </td>
                      <td className="px-4 py-3 font-semibold">{e.name}</td>
                      <td className="px-4 py-3">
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
                      <td className="px-4 py-3">₹{Number(sheet?.attendance?.[e.id]?.day_payable || 0).toFixed(2)}</td>
                      <td className="px-4 py-3">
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
            </CardContent>
          </Card>
          <AdminPager
            page={pager.page}
            pageCount={pager.pageCount}
            from={pager.from}
            to={pager.to}
            total={pager.total}
            onPage={pager.setPage}
          />
        </>
      )}
    </div>
  );
}
