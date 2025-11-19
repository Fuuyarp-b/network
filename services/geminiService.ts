import { GoogleGenAI, Type } from "@google/genai";
import { LogAnalysisData } from "../types";

// Initialize the client strictly from process.env
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

export const analyzeNetworkLogs = async (logContent: string): Promise<LogAnalysisData> => {
  if (!apiKey) {
    throw new Error("ไม่พบ API Key: กรุณาตั้งค่า process.env.API_KEY ในการตั้งค่า Vercel");
  }

  const model = "gemini-2.5-flash";
  
  const systemInstruction = `
    คุณเป็นผู้เชี่ยวชาญด้านเครือข่าย (Network Engineer Expert) หน้าที่ของคุณคือวิเคราะห์ Log ของอุปกรณ์เครือข่าย (Cisco, MikroTik, Juniper, Firewall logs, Linux Syslog ฯลฯ)
    
    ให้วิเคราะห์ตามหัวข้อต่อไปนี้:
    1. 🔍 สรุปเหตุการณ์สำคัญ
    2. 👤 ใครทำอะไร (IP / MAC / User)
    3. 🔌 สถานะพอร์ต (Up/Down/Flapping)
    4. ⚠️ ความผิดปกติ (Auth fail, DHCP Snooping, STP, High CPU)
    5. 🛠 คำแนะนำในการแก้ไข
    6. 🧩 ความเสี่ยงในอนาคต

    คุณต้องตอบกลับเป็น JSON Format เท่านั้น โดยมีโครงสร้างดังนี้:
    - summaryStats: object เก็บตัวเลขสถิติ
    - timeSeries: array สำหรับกราฟเส้น (แยกตามช่วงเวลา)
    - eventDistribution: array สำหรับกราฟวงกลม (ประเภท Log เช่น Error, Info, Warning)
    - portStatus: array ระบุสถานะ Interface
    - markdownReport: string สรุปรายงานแบบละเอียดเป็นภาษาไทย (Format Markdown)
  `;

  const prompt = `
    นี่คือ Network Log ที่ต้องการวิเคราะห์:
    """
    ${logContent}
    """

    กรุณาวิเคราะห์และสร้าง JSON Output ตาม Schema ที่กำหนด ให้ส่วนของ markdownReport เขียนเป็นภาษาไทยที่เข้าใจง่าย เป็นมืออาชีพ
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summaryStats: {
              type: Type.OBJECT,
              properties: {
                totalEvents: { type: Type.INTEGER },
                errorCount: { type: Type.INTEGER },
                warningCount: { type: Type.INTEGER },
                uniqueIPs: { type: Type.INTEGER },
              },
              required: ["totalEvents", "errorCount", "warningCount", "uniqueIPs"],
            },
            timeSeries: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  time: { type: Type.STRING, description: "Time label e.g. 10:00" },
                  events: { type: Type.INTEGER },
                }
              }
            },
            eventDistribution: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  value: { type: Type.INTEGER },
                }
              }
            },
            portStatus: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  interface: { type: Type.STRING },
                  status: { type: Type.STRING, enum: ["UP", "DOWN", "FLAPPING", "UNKNOWN"] },
                  lastChange: { type: Type.STRING },
                }
              }
            },
            markdownReport: { type: Type.STRING, description: "Comprehensive report in Thai Markdown" },
          },
          required: ["summaryStats", "timeSeries", "eventDistribution", "portStatus", "markdownReport"],
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as LogAnalysisData;
    } else {
      throw new Error("Empty response from AI");
    }
  } catch (error: any) {
    console.error("Analysis Error:", error);
    throw new Error(error.message || "เกิดข้อผิดพลาดในการวิเคราะห์ Log");
  }
};