import { Server } from 'socket.io';
import { db } from '../setting/connection.js';

// Fungsi log dengan timestamp
function logWithTime(message) {
  const now = new Date();
  const formatted = now.toLocaleString('sv-SE'); // Format: YYYY-MM-DD HH:mm:ss
  console.log(`[${formatted}] ${message}`);
}

function errorWithTime(message) {
  const now = new Date();
  const formatted = now.toLocaleString('sv-SE');
  console.error(`[${formatted}] ${message}`);
}

export function setupSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: '*',
    },
  });

  io.on('connection', (socket) => {
    logWithTime(`🟢 Client connected: ${socket.id}`);

    let interval;

    socket.on('trackObat', async (no_rm) => {
      logWithTime(`📥 Tracking resep untuk no_rm: ${no_rm}`);

      if (interval) clearInterval(interval);

      interval = setInterval(async () => {
        try {
          const [rows] = await db.query(
            `
            SELECT  
    b_resep.*
FROM rssh_billing.b_kunjungan
JOIN rssh_billing.b_ms_pasien 
  ON b_kunjungan.pasien_id = b_ms_pasien.id
JOIN rssh_billing.b_resep 
  ON b_kunjungan.id = b_resep.kunjungan_id
WHERE b_ms_pasien.no_rm = ?
  AND b_kunjungan.id = (
    SELECT MAX(b_kunjungan.id)
    FROM rssh_billing.b_kunjungan
    JOIN rssh_billing.b_ms_pasien 
      ON b_kunjungan.pasien_id = b_ms_pasien.id
    WHERE b_ms_pasien.no_rm = ?
  )
            `,
            [no_rm, no_rm]
          );

          if (rows.length > 0) {
            const statuses = rows.map(row => row.status).join(', ');
            logWithTime(`📦 Status diterima no_rm ${no_rm}: [${statuses}]`);

            socket.emit('updateStatusObat', rows);

            const selesai = rows.every((row) => row.status === 4);
            if (selesai) {
              logWithTime(`✅ Status obat selesai untuk no_rm ${no_rm}. Stop tracking and disconnect.`);
              clearInterval(interval);
              socket.disconnect(true);
            }
          } else {
            logWithTime(`⚠️ Tidak ada data resep ditemukan untuk no_rm ${no_rm}`);
            socket.emit('updateStatusObat', []);
          }

        } catch (err) {
          errorWithTime(`❌ Error query untuk no_rm ${no_rm}: ${err.message}`);
          socket.emit('errorStatusObat', { message: err.message });
        }
      }, 5000);
    });

    socket.on('disconnect', () => {
      if (interval) clearInterval(interval);
      logWithTime(`🔴 Client disconnected: ${socket.id}`);
    });
  });
}
