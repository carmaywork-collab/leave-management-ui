import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { format, eachDayOfInterval, differenceInDays } from "date-fns";

// Dummy data
const initialRequests = [
  { id: 1, name: "John Crompton", type: "Annual Leave", from: "2025-06-07", to: "2025-06-09", status: "Approved" },
  { id: 2, name: "Julia Hope", type: "Sick Leave", from: "2025-06-05", to: "2025-06-06", status: "Pending" },
];

export default function LeaveDashboard() {
  const [leaveType, setLeaveType] = useState("Annual Leave");
  const [requests, setRequests] = useState(initialRequests);
  const [fromDate, setFromDate] = useState(new Date());
  const [toDate, setToDate] = useState(new Date());
  const [entitlements, setEntitlements] = useState({
    "John Crompton": 20,
    "Julia Hope": 20,
    "Tony Taylor": 20,
  });

  const [newName, setNewName] = useState("");
  const [newEntitlement, setNewEntitlement] = useState(20);

  const handleRequest = () => {
    const newRequest = {
      id: requests.length + 1,
      name: "Tony Taylor", // In real app, use logged-in user
      type: leaveType,
      from: fromDate.toISOString().split("T")[0],
      to: toDate.toISOString().split("T")[0],
      status: "Pending",
    };
    setRequests([...requests, newRequest]);
  };

  const handleApproval = (id, status) => {
    setRequests(
      requests.map(r => r.id === id ? { ...r, status } : r)
    );
  };

  const calculateLeaveTaken = (name) => {
    return requests.reduce((total, r) => {
      if (r.name === name && r.status === "Approved" && r.type === "Annual Leave") {
        const days = differenceInDays(new Date(r.to), new Date(r.from)) + 1;
        return total + days;
      }
      return total;
    }, 0);
  };

  const handleAddStaff = () => {
    if (newName.trim() === "") return;
    setEntitlements({ ...entitlements, [newName]: newEntitlement });
    setNewName("");
    setNewEntitlement(20);
  };

  const updateEntitlement = (name, value) => {
    setEntitlements({ ...entitlements, [name]: parseInt(value) || 0 });
  };

  const generateCalendar = () => {
    const start = new Date("2025-06-01");
    const end = new Date("2025-06-14");
    const days = eachDayOfInterval({ start, end });

    return (
      <div className="overflow-x-auto">
        <table className="min-w-full border text-sm">
          <thead>
            <tr>
              <th className="p-2 border">Name</th>
              {days.map(d => (
                <th key={d} className="p-1 border text-xs">{format(d, "dd/MM")}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.keys(entitlements).map(name => {
              const personRequests = requests.filter(r => r.name === name);
              return (
                <tr key={name}>
                  <td className="p-2 border font-semibold">{name}</td>
                  {days.map(d => {
                    const leave = personRequests.find(r => new Date(r.from) <= d && d <= new Date(r.to));
                    return (
                      <td key={d} className={`p-1 border text-center ${leave ? (leave.status === 'Approved' ? 'bg-green-200' : 'bg-yellow-200') : ''}`}>
                        {leave ? "•" : ""}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Staff Leave Request */}
      <Card className="shadow-lg">
        <CardContent className="space-y-4">
          <h2 className="text-xl font-bold">Request Leave</h2>
          <Select onValueChange={setLeaveType}>
            <SelectTrigger><SelectValue placeholder="Leave Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Annual Leave">Annual Leave</SelectItem>
              <SelectItem value="Sick Leave">Sick Leave</SelectItem>
              <SelectItem value="Unpaid Leave">Unpaid Leave</SelectItem>
            </SelectContent>
          </Select>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm">From:</p>
              <Calendar mode="single" selected={fromDate} onSelect={setFromDate} />
            </div>
            <div>
              <p className="text-sm">To:</p>
              <Calendar mode="single" selected={toDate} onSelect={setToDate} />
            </div>
          </div>
          <Button className="w-full" onClick={handleRequest}>Submit Request</Button>
        </CardContent>
      </Card>

      {/* Admin Leave Records */}
      <Card className="shadow-lg">
        <CardContent>
          <h2 className="text-xl font-bold mb-4">Admin Leave Records</h2>
          <div className="space-y-2">
            {requests.map(r => (
              <div key={r.id} className="p-3 border rounded-lg flex justify-between items-center">
                <div>
                  <p className="font-semibold">{r.name}</p>
                  <p className="text-sm">{r.type} | {r.from} → {r.to}</p>
                  <p className={`text-xs ${r.status === 'Approved' ? 'text-green-600' : r.status === 'Rejected' ? 'text-red-600' : 'text-yellow-600'}`}>{r.status}</p>
                </div>
                {r.status === "Pending" && (
                  <div className="space-x-2">
                    <Button size="sm" onClick={() => handleApproval(r.id, "Approved")}>Approve</Button>
                    <Button size="sm" variant="destructive" onClick={() => handleApproval(r.id, "Rejected")}>Reject</Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Shared Calendar */}
      <Card className="col-span-1 md:col-span-2 shadow-lg">
        <CardContent>
          <h2 className="text-xl font-bold mb-4">Team Shared Calendar</h2>
          {generateCalendar()}
        </CardContent>
      </Card>

      {/* Leave Balance with Admin Controls */}
      <Card className="col-span-1 md:col-span-2 shadow-lg">
        <CardContent>
          <h2 className="text-xl font-bold mb-4">Leave Balance Tracker</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {Object.keys(entitlements).map(name => {
              const taken = calculateLeaveTaken(name);
              const remaining = entitlements[name] - taken;
              return (
                <div key={name} className="p-3 border rounded-lg space-y-1">
                  <p className="font-semibold">{name}</p>
                  <label className="text-sm">Entitled Days:</label>
                  <Input
                    type="number"
                    value={entitlements[name]}
                    onChange={(e) => updateEntitlement(name, e.target.value)}
                  />
                  <p className="text-sm text-green-700">Taken: {taken} days</p>
                  <p className="text-sm text-blue-700">Remaining: {remaining} days</p>
                </div>
              );
            })}
          </div>

          {/* Add New Staff */}
          <div className="flex gap-2 items-center">
            <Input
              placeholder="Staff Name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <Input
              type="number"
              value={newEntitlement}
              onChange={(e) => setNewEntitlement(parseInt(e.target.value) || 0)}
            />
            <Button onClick={handleAddStaff}>Add Staff</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
