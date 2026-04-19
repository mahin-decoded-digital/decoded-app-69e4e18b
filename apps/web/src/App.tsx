import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';

import Login from '@/pages/Login';
import Signup from '@/pages/Signup';
import Today from '@/pages/Today';
import Upcoming from '@/pages/Upcoming';
import Past from '@/pages/Past';
import Trash from '@/pages/Trash';
import Search from '@/pages/Search';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/today" replace />} />
          <Route path="/today" element={<Today />} />
          <Route path="/upcoming" element={<Upcoming />} />
          <Route path="/past" element={<Past />} />
          <Route path="/trash" element={<Trash />} />
          <Route path="/search" element={<Search />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
