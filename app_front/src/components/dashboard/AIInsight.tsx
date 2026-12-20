export default function AIInsight({ score }: { score: number }) {
  let message = "";

  if (score < 30) message = "🟢 Faible risque";
  else if (score < 70) message = "🟡 Risque modéré";
  else message = "🔴 Risque élevé";

  return (
    <div className="bg-white p-5 rounded-xl shadow">
      <h2 className="font-bold mb-2">🧠 AI Insight</h2>
      <p>{message}</p>
    </div>
  );
}