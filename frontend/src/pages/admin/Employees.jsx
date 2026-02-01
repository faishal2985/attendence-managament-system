
import EmployeeForm from "../../components/EmployeeForm";
import EmployeeList from "../../components/EmployeeList";
import { useState } from "react";

export default function Employees() {
  const [refresh, setRefresh] = useState(false);

  return (
    <>
      <section className="card">
        <h4>New Employee Added</h4>
        <EmployeeForm onSuccess={() => setRefresh(!refresh)} />
      </section>

      <section className="card">
        <h4>Employee List</h4>
        <EmployeeList refresh={refresh} />
      </section>
    </>
  );
}
