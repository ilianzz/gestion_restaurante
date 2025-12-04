import { createContext, useEffect, useState } from "react";
import axios from "axios";

export const ReservaProvider = createContext();

const ReservaContext = ({ children }) => {
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(false);

  const API_BASE = 'http://localhost:4000';

  const getReservas = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(
        `${API_BASE}/api/reserve`
      );
      setReservas(data);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };
  const addReserva = async (reserva) => {
    try {
      const { data } = await axios.post(
        `${API_BASE}/api/reserve/create`,
        reserva
      );
      setReservas([...reservas, data]);
      return data;
    } catch (error) {
      throw error;
    }
  };
  const updateReserva = async (id, reserva) => {
    try {
      const { data } = await axios.put(
        `${API_BASE}/api/reserve/update/${id}`,
        reserva
      );
      setReservas(
        reservas.map((reserva) => (reserva._id === id ? data : reserva))
      );
    } catch (error) {}
  };
  const deleteReserva = async (id) => {
    try {
      await axios.delete(
        `${API_BASE}/api/reserve/delete/${id}`
      );
      setReservas(reservas.filter((reserva) => reserva._id !== id));
    } catch (error) {}
  };

  const pagarReserva = async (id, pago) => {
    try {
      const { data } = await axios.post(
        `${API_BASE}/api/reserve/${id}/pay`,
        pago
      );
      return data;
    } catch (error) {
      throw error;
    }
  };

  useEffect(() => {
    getReservas();
  }, []);

  return (
    <ReservaProvider.Provider
      value={{
        reservas,
        loading,
        getReservas,
        addReserva,
        updateReserva,
        deleteReserva,
        pagarReserva,
      }}
    >
      {children}
    </ReservaProvider.Provider>
  );
};
export default ReservaContext;
