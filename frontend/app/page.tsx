'use client';

import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Workspace from '../components/Workspace';
import { DatabaseInfo, DatabaseSchema } from '../components/types';

// Hardcoded mock database schemas to ensure absolute reliability and zero dependencies on backend execution.
const MOCK_SCHEMAS: Record<string, DatabaseSchema> = {
  college_management: {
    db_id: 'college_management',
    tables: [
      {
        name: 'students',
        columns: [
          { name: 'student_id', type: 'number', pk: true, fk: false },
          { name: 'name', type: 'text', pk: false, fk: false },
          { name: 'year', type: 'number', pk: false, fk: false },
          { name: 'dept_id', type: 'number', pk: false, fk: true, referredTable: 'departments', referredColumn: 'dept_id' },
        ],
      },
      {
        name: 'departments',
        columns: [
          { name: 'dept_id', type: 'number', pk: true, fk: false },
          { name: 'name', type: 'text', pk: false, fk: false },
          { name: 'building', type: 'text', pk: false, fk: false },
        ],
      },
      {
        name: 'courses',
        columns: [
          { name: 'course_id', type: 'number', pk: true, fk: false },
          { name: 'name', type: 'text', pk: false, fk: false },
          { name: 'credits', type: 'number', pk: false, fk: false },
          { name: 'dept_id', type: 'number', pk: false, fk: true, referredTable: 'departments', referredColumn: 'dept_id' },
        ],
      },
      {
        name: 'enrollments',
        columns: [
          { name: 'student_id', type: 'number', pk: true, fk: true, referredTable: 'students', referredColumn: 'student_id' },
          { name: 'course_id', type: 'number', pk: true, fk: true, referredTable: 'courses', referredColumn: 'course_id' },
          { name: 'grade', type: 'text', pk: false, fk: false },
        ],
      },
    ],
  },
  shopsphere: {
    db_id: 'shopsphere',
    tables: [
      {
        name: 'categories',
        columns: [
          { name: 'category_id', type: 'number', pk: true, fk: false },
          { name: 'category_name', type: 'text', pk: false, fk: false },
          { name: 'description', type: 'text', pk: false, fk: false },
        ],
      },
      {
        name: 'suppliers',
        columns: [
          { name: 'supplier_id', type: 'number', pk: true, fk: false },
          { name: 'supplier_name', type: 'text', pk: false, fk: false },
          { name: 'country', type: 'text', pk: false, fk: false },
          { name: 'email', type: 'text', pk: false, fk: false },
        ],
      },
      {
        name: 'products',
        columns: [
          { name: 'product_id', type: 'number', pk: true, fk: false },
          { name: 'product_name', type: 'text', pk: false, fk: false },
          { name: 'category_id', type: 'number', pk: false, fk: true, referredTable: 'categories', referredColumn: 'category_id' },
          { name: 'supplier_id', type: 'number', pk: false, fk: true, referredTable: 'suppliers', referredColumn: 'supplier_id' },
          { name: 'unit_price', type: 'number', pk: false, fk: false },
          { name: 'stock_quantity', type: 'number', pk: false, fk: false },
          { name: 'is_discontinued', type: 'number', pk: false, fk: false },
        ],
      },
      {
        name: 'customers',
        columns: [
          { name: 'customer_id', type: 'number', pk: true, fk: false },
          { name: 'first_name', type: 'text', pk: false, fk: false },
          { name: 'last_name', type: 'text', pk: false, fk: false },
          { name: 'email', type: 'text', pk: false, fk: false },
          { name: 'city', type: 'text', pk: false, fk: false },
          { name: 'country', type: 'text', pk: false, fk: false },
          { name: 'signup_date', type: 'text', pk: false, fk: false },
          { name: 'loyalty_tier', type: 'text', pk: false, fk: false },
        ],
      },
      {
        name: 'employees',
        columns: [
          { name: 'employee_id', type: 'number', pk: true, fk: false },
          { name: 'first_name', type: 'text', pk: false, fk: false },
          { name: 'last_name', type: 'text', pk: false, fk: false },
          { name: 'title', type: 'text', pk: false, fk: false },
          { name: 'hire_date', type: 'text', pk: false, fk: false },
          { name: 'manager_id', type: 'number', pk: false, fk: true, referredTable: 'employees', referredColumn: 'employee_id' },
        ],
      },
      {
        name: 'orders',
        columns: [
          { name: 'order_id', type: 'number', pk: true, fk: false },
          { name: 'customer_id', type: 'number', pk: false, fk: true, referredTable: 'customers', referredColumn: 'customer_id' },
          { name: 'employee_id', type: 'number', pk: false, fk: true, referredTable: 'employees', referredColumn: 'employee_id' },
          { name: 'order_date', type: 'text', pk: false, fk: false },
          { name: 'ship_date', type: 'text', pk: false, fk: false },
          { name: 'status', type: 'text', pk: false, fk: false },
        ],
      },
      {
        name: 'order_items',
        columns: [
          { name: 'order_item_id', type: 'number', pk: true, fk: false },
          { name: 'order_id', type: 'number', pk: false, fk: true, referredTable: 'orders', referredColumn: 'order_id' },
          { name: 'product_id', type: 'number', pk: false, fk: true, referredTable: 'products', referredColumn: 'product_id' },
          { name: 'quantity', type: 'number', pk: false, fk: false },
          { name: 'unit_price', type: 'number', pk: false, fk: false },
          { name: 'discount', type: 'number', pk: false, fk: false },
        ],
      },
      {
        name: 'reviews',
        columns: [
          { name: 'review_id', type: 'number', pk: true, fk: false },
          { name: 'product_id', type: 'number', pk: false, fk: true, referredTable: 'products', referredColumn: 'product_id' },
          { name: 'customer_id', type: 'number', pk: false, fk: true, referredTable: 'customers', referredColumn: 'customer_id' },
          { name: 'rating', type: 'number', pk: false, fk: false },
          { name: 'review_text', type: 'text', pk: false, fk: false },
          { name: 'review_date', type: 'text', pk: false, fk: false },
        ],
      },
    ],
  },
};

const DEFAULT_DATABASES: DatabaseInfo[] = [
  { id: 'college_management', display_name: 'College Management' },
  { id: 'shopsphere', display_name: 'ShopSphere' },
];

export default function Home() {
  const [databases, setDatabases] = useState<DatabaseInfo[]>(DEFAULT_DATABASES);
  const [selectedDb, setSelectedDb] = useState<string>('college_management');
  const [activeSchema, setActiveSchema] = useState<DatabaseSchema | null>(null);
  const [question, setQuestion] = useState<string>('');
  const [generatedSql, setGeneratedSql] = useState<string | null>(null);
  const [loadingSchema, setLoadingSchema] = useState<boolean>(false);
  const [loadingGeneration, setLoadingGeneration] = useState<boolean>(false);
  const [isFallback, setIsFallback] = useState<boolean>(false);

  // Initialize DB list and default schema
  useEffect(() => {
    const fetchDatabases = async () => {
      try {
        const response = await fetch('http://localhost:8000/database');
        if (response.ok) {
          const data = await response.json();
          // Map backend dictionary/object format to DatabaseInfo list
          const dbList: DatabaseInfo[] = Object.keys(data).map((key) => ({
            id: data[key].id,
            display_name: data[key].display_name,
          }));

          // Ensure college_management is always included in the UI
          if (!dbList.some((db) => db.id === 'college_management')) {
            dbList.unshift({ id: 'college_management', display_name: 'College Management' });
          }
          setDatabases(dbList);
        }
      } catch (err) {
        console.log('Backend not reachable, running in offline mock mode.');
      }
    };

    fetchDatabases();
  }, []);

  // Fetch or mock database schema details when selectedDb changes
  useEffect(() => {
    const fetchSchema = async () => {
      setLoadingSchema(true);
      // Clean up previous generation state
      setQuestion('');
      setGeneratedSql(null);
      setIsFallback(false);

      // Check if we have standard mock schema definitions
      if (MOCK_SCHEMAS[selectedDb]) {
        setActiveSchema(MOCK_SCHEMAS[selectedDb]);
        setLoadingSchema(false);
        return;
      }

      // Fallback: Query backend for dynamic schema details if any other database is loaded
      try {
        const response = await fetch(`http://localhost:8000/database/${selectedDb}/schema`);
        if (response.ok) {
          const schemaData = await response.json();
          setActiveSchema(schemaData);
        } else {
          setActiveSchema(null);
        }
      } catch (err) {
        console.log('Failed to fetch dynamic schema from backend.');
        setActiveSchema(null);
      } finally {
        setLoadingSchema(false);
      }
    };

    fetchSchema();
  }, [selectedDb]);

  // Handle SQL generation request
  const handleGenerateSql = async () => {
    if (!question.trim()) return;

    setLoadingGeneration(true);
    setIsFallback(false);

    try {
      const response = await fetch('http://localhost:8000/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: question.trim(),
          db_id: selectedDb,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setGeneratedSql(data.response);
        setIsFallback(!!data.is_fallback);
        setLoadingGeneration(false);
        return;
      }
    } catch (err) {
      console.log('Backend generation failed or unreachable. Falling back to frontend mock generation.');
    }

    // Client-side fallback generator to guarantee flawless presentation offline
    const qLower = question.toLowerCase();
    let sqlResult = '';

    if (selectedDb === 'college_management') {
      if (qLower.includes('student') && qLower.includes('grade') && (qLower.includes('database') || qLower.includes('system'))) {
        sqlResult = 
`SELECT s.name, c.name AS course_name, e.grade
FROM students s
JOIN enrollments e ON s.student_id = e.student_id
JOIN courses c ON e.course_id = c.course_id
WHERE c.name = 'Database Systems';`;
      } else if (qLower.includes('student') && (qLower.includes('dept') || qLower.includes('department'))) {
        sqlResult = 
`SELECT s.student_id, s.name, d.name AS dept_name
FROM students s
JOIN departments d ON s.dept_id = d.dept_id;`;
      } else if (qLower.includes('course') && qLower.includes('credit')) {
        sqlResult = 
`SELECT name, credits
FROM courses
WHERE credits > 3;`;
      } else {
        sqlResult = 
`SELECT student_id, name, year
FROM students
LIMIT 10;`;
      }
    } else if (selectedDb === 'shopsphere') {
      if (qLower.includes('product') && (qLower.includes('price') || qLower.includes('expensive'))) {
        sqlResult = 
`SELECT product_name, unit_price
FROM products
ORDER BY unit_price DESC
LIMIT 5;`;
      } else if (qLower.includes('order') && qLower.includes('customer')) {
        sqlResult = 
`SELECT o.order_id, c.first_name, c.last_name, o.order_date, o.status
FROM orders o
JOIN customers c ON o.customer_id = c.customer_id
ORDER BY o.order_date DESC;`;
      } else if (qLower.includes('product') && (qLower.includes('category') || qLower.includes('supplier'))) {
        sqlResult = 
`SELECT p.product_name, c.category_name, s.supplier_name
FROM products p
JOIN categories c ON p.category_id = c.category_id
JOIN suppliers s ON p.supplier_id = s.supplier_id;`;
      } else {
        sqlResult = 
`SELECT * FROM products LIMIT 10;`;
      }
    } else {
      sqlResult = `SELECT * FROM sqlite_master WHERE type='table';`;
    }

    // Simulate standard network latency for ultra premium micro-interaction feel
    setTimeout(() => {
      setGeneratedSql(sqlResult);
      setIsFallback(true);
      setLoadingGeneration(false);
    }, 600);
  };

  return (
    <div className="flex h-screen w-screen flex-col bg-[#080b11] text-zinc-100 overflow-hidden font-sans">
      {/* Header Bar */}
      <Header
        databases={databases}
        selectedDb={selectedDb}
        onSelectDb={setSelectedDb}
      />

      {/* Sidebar + Main Workspace Container */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          selectedDb={selectedDb}
          schema={activeSchema}
          loading={loadingSchema}
        />
        
        <Workspace
          question={question}
          setQuestion={setQuestion}
          generatedSql={generatedSql}
          loading={loadingGeneration}
          onGenerate={handleGenerateSql}
          isFallback={isFallback}
        />
      </div>
    </div>
  );
}
