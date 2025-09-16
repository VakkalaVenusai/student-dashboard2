"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ScatterChart,
  Scatter,
  CartesianGrid,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from "recharts";

export default function Dashboard() {
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    fetch("/student-dataset.json")
      .then((res) => res.json())
      .then((data) => {
        setStudents(data);
        setSelectedStudent(data[0]); // default first student
      });
  }, []);

  if (students.length === 0) return <p className="p-6">Loading...</p>;

  // === Averages ===
  const avg = (key) =>
    (students.reduce((sum, s) => sum + s[key], 0) / students.length).toFixed(2);

  const overviewStats = [
    { name: "Assessment Score", value: avg("assessment_score") },
    { name: "Comprehension", value: avg("comprehension") },
    { name: "Attention", value: avg("attention") },
    { name: "Focus", value: avg("focus") },
    { name: "Retention", value: avg("retention") },
    { name: "Engagement Time", value: avg("engagement_time") },
  ];

  // Skills for bar + radar
  const skillStats = [
    { name: "Comprehension", value: avg("comprehension") },
    { name: "Attention", value: avg("attention") },
    { name: "Focus", value: avg("focus") },
    { name: "Retention", value: avg("retention") },
    { name: "Engagement Time", value: avg("engagement_time") },
  ];

  return (
    <div className="p-6 space-y-8 text-gray-900">
      <h1 className="text-2xl font-bold">📊 Student Performance Dashboard</h1>

      {/* Overview */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {overviewStats.map((stat, i) => (
          <div
            key={i}
            className="p-4 bg-white shadow rounded-xl text-center"
          >
            <h2 className="font-semibold">{stat.name}</h2>
            <p className="text-xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Bar Chart */}
      <div className="p-4 bg-white shadow rounded-xl">
        <h2 className="text-lg font-semibold mb-2">Average Skill Levels</h2>
        <BarChart width={600} height={300} data={skillStats}>
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="value" fill="#4F46E5" />
        </BarChart>
      </div>

      {/* Scatter Plot */}
      <div className="p-4 bg-white shadow rounded-xl">
        <h2 className="text-lg font-semibold mb-2">
          Attention vs Assessment Score
        </h2>
        <ScatterChart width={600} height={300}>
          <CartesianGrid />
          <XAxis
            type="number"
            dataKey="attention"
            name="Attention"
            label={{ value: "Attention", position: "insideBottom", offset: -5 }}
          />
          <YAxis
            type="number"
            dataKey="assessment_score"
            name="Assessment Score"
            label={{ value: "Assessment Score", angle: -90, position: "insideLeft" }}
          />
          <Tooltip cursor={{ strokeDasharray: "3 3" }} />
          <Scatter name="Students" data={students} fill="#E11D48" />
        </ScatterChart>
      </div>

      {/* Radar Chart */}
      <div className="p-4 bg-white shadow rounded-xl">
        <h2 className="text-lg font-semibold mb-2">
          Radar Profile – {selectedStudent?.name}
        </h2>

        {/* Dropdown to pick student */}
        <select
          className="border p-2 rounded mb-4"
          value={selectedStudent?.student_id}
          onChange={(e) =>
            setSelectedStudent(
              students.find((s) => s.student_id === e.target.value)
            )
          }
        >
          {students.map((s) => (
            <option key={s.student_id} value={s.student_id}>
              {s.name} ({s.student_id})
            </option>
          ))}
        </select>

        <RadarChart
          cx={250}
          cy={200}
          outerRadius={120}
          width={500}
          height={400}
          data={[
            { skill: "Comprehension", value: selectedStudent.comprehension },
            { skill: "Attention", value: selectedStudent.attention },
            { skill: "Focus", value: selectedStudent.focus },
            { skill: "Retention", value: selectedStudent.retention },
            { skill: "Engagement", value: selectedStudent.engagement_time },
          ]}
        >
          <PolarGrid />
          <PolarAngleAxis dataKey="skill" />
          <PolarRadiusAxis angle={30} domain={[0, 100]} />
          <Radar
            name={selectedStudent.name}
            dataKey="value"
            stroke="#2563EB"
            fill="#3B82F6"
            fillOpacity={0.6}
          />
        </RadarChart>
      </div>

      {/* Student Table with Search */}
      <div className="p-4 bg-white shadow rounded-xl overflow-x-auto">
        <h2 className="text-lg font-semibold mb-4">Student Data</h2>

        {/* Search Bar */}
        <input
          type="text"
          placeholder="🔍 Search by name or ID..."
          className="border p-2 mb-4 w-full rounded-lg"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <table className="table-auto w-full border-collapse border text-gray-900">
          <thead>
            <tr className="bg-gray-100 font-bold">
              <th className="border p-2">ID</th>
              <th className="border p-2">Name</th>
              <th className="border p-2">Class</th>
              <th className="border p-2">Score</th>
              <th className="border p-2">Predicted</th>
              <th className="border p-2">Persona</th>
            </tr>
          </thead>
          <tbody>
            {students
              .filter(
                (s) =>
                  s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  s.student_id
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase())
              )
              .map((s, i) => (
                <tr
                  key={i}
                  className="text-center text-sm hover:bg-gray-50"
                >
                  <td className="border p-2 font-medium">{s.student_id}</td>
                  <td className="border p-2 font-medium">{s.name}</td>
                  <td className="border p-2">{s.class}</td>
                  <td className="border p-2">{s.assessment_score}</td>
                  <td className="border p-2">
                    {s.predicted_score.toFixed(2)}
                  </td>
                  <td className="border p-2">{s.persona}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Insights */}
      <div className="p-4 bg-white shadow rounded-xl">
        <h2 className="text-lg font-semibold mb-2">📌 Key Insights</h2>
        <ul className="list-disc ml-6 space-y-1">
          <li>
            Attention and Comprehension show the strongest correlation with
            performance.
          </li>
          <li>
            Students are grouped into three personas: Analytical, Practical,
            Creative learners.
          </li>
          <li>
            The ML model predicts scores with a good fit; attention contributes
            the most weight.
          </li>
        </ul>
      </div>
    </div>
  );
}