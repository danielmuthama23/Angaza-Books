import { useEffect, useState } from "react";
import { Camera, AlertTriangle } from "lucide-react";
import { getCameras } from "../api/client.js";
import { getSocket } from "../api/socket.js";
import { CV_URL } from "../api/client.js";
import { Card, SectionTitle } from "../components/common/Primitives.jsx";
import { TEAL, CRIMSON, HAIR } from "../styles/tokens.js";

export default function CCTVPage() {
  const [cameras, setCameras] = useState([]);
  const [alertCam, setAlertCam] = useState(null);

  useEffect(() => {
    getCameras().then(setCameras).catch(() => setCameras([
      { id: "CAM-01", label: "Front Entrance", restricted: false },
      { id: "CAM-02", label: "Sales Floor", restricted: false },
      { id: "CAM-03", label: "Reading Nook", restricted: false },
      { id: "CAM-04", label: "Storage Room", restricted: true },
    ]));
    const socket = getSocket();
    const onIntrusion = ({ camera }) => {
      setAlertCam(camera.id);
      setTimeout(() => setAlertCam(null), 15000);
    };
    socket.on("security:intrusion", onIntrusion);
    return () => socket.off("security:intrusion", onIntrusion);
  }, []);

  return (
    <div>
      <SectionTitle eyebrow="Security" title="CCTV feeds — live object detection"
        right={<div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12, color: TEAL }}><Camera size={14} /> {cameras.length} cameras configured</div>} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {cameras.map((cam) => (
          <Card key={cam.id} style={{ padding: 12, border: alertCam === cam.id ? `1px solid ${CRIMSON}88` : `1px solid ${HAIR}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600 }}>{cam.id} · {cam.label}</div>
              {alertCam === cam.id && <span style={{ fontSize: 10.5, color: CRIMSON, fontWeight: 700, display: "flex", alignItems: "center", gap: 4 }}><AlertTriangle size={12} /> Intrusion</span>}
            </div>
            <img
              src={`${CV_URL}/cameras/${cam.id}/stream`}
              alt={`${cam.label} live feed`}
              style={{ width: "100%", borderRadius: 8, display: "block", background: "#0b0e14", aspectRatio: "16/9", objectFit: "cover" }}
              onError={(e) => { e.currentTarget.src = ""; }}
            />
          </Card>
        ))}
      </div>
      <div style={{ marginTop: 12, fontSize: 11, color: "#8B8FA3" }}>
        Feeds are served by the Python cv-service (YOLOv8 person detection, OpenCV capture) at {CV_URL}. If the
        service isn't running, start it with <code>uvicorn main:app --port 8001</code> from <code>cv-service/</code>.
      </div>
    </div>
  );
}
