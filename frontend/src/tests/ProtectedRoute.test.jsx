import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import ProtectedRoute from "../components/ProtectedRoute";

vi.mock("../hooks/useAuth", () => ({
  useAuth: vi.fn(),
}));

import { useAuth } from "../hooks/useAuth";

describe("ProtectedRoute", () => {
  it("redirects an unauthenticated user to login", () => {
    useAuth.mockReturnValue({ user: null });

    render(
      <MemoryRouter initialEntries={["/client"]}>
        <Routes>
          <Route path="/login" element={<div>Login page</div>} />
          <Route element={<ProtectedRoute role="client" />}>
            <Route path="/client" element={<div>Client page</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Login page")).toBeInTheDocument();
  });

  it("redirects a technician away from a client route", () => {
    useAuth.mockReturnValue({ user: { role: "technician" } });

    render(
      <MemoryRouter initialEntries={["/client"]}>
        <Routes>
          <Route path="/technician" element={<div>Technician page</div>} />
          <Route element={<ProtectedRoute role="client" />}>
            <Route path="/client" element={<div>Client page</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Technician page")).toBeInTheDocument();
  });
});
