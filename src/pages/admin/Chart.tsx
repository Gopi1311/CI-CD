import { useEffect, useState, useRef } from "react";
import { Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJs,
  Tooltip,
  Legend,
  ArcElement,
  Chart,
  type AnimationSpec,
} from "chart.js";
import { api } from "../../congif/api";

ChartJs.register(Tooltip, Legend, ArcElement);

interface BorrowStatusItem {
  _id: string;
  count: number;
}

const BorrowStatusPieChart = () => {
  const [borrowData, setBorrowData] = useState<BorrowStatusItem[]>([]);
  const progressRef = useRef(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get("/admin/chart");
        setBorrowData(res.data.chartData.borrowStatusCount);
      } catch (err) {
        console.error("Error:", err);
      }
    };
    fetchData();
  }, []);

  const colors = [
    "rgba(59, 130, 246, 0.9)",
    "rgba(16, 185, 129, 0.9)",
    "rgba(245, 158, 11, 0.9)",
  ];

  const fadedColors = colors.map((c) => c.replace("0.9", "0.2"));

  const totalcount = borrowData.reduce((sum, i) => sum + i.count, 0);

  const data = {
    labels: borrowData.map((item) => item._id),
    datasets: [
      {
        label: "Borrow Status",
        data: borrowData.map((item) => item.count),
        backgroundColor: fadedColors,
        hoverBackgroundColor: colors,
        borderColor: "#fff",
        hoverOffset: 6,
        cutout: "52%",
        animation: {
          duration: 1500,
          easing: "easeOutCubic" as AnimationSpec<"doughnut">["easing"],
        },
      },
    ],
  };

  const getFontSize = (chart: Chart) => {
    if (chart.width < 200) return 14;
    if (chart.width < 300) return 18;
    if (chart.width < 400) return 22;
    return 26;
  };

  const centerTextPlugin = {
    id: "centerText",
    beforeDatasetsDraw(chart: Chart) {
      const { ctx } = chart;
      ctx.save();

      const meta = chart.getDatasetMeta(0).data[0];
      if (!meta) return;

      const x = meta.x;
      const y = meta.y;

      // Use ref instead of reassign variable
      progressRef.current = Math.min(progressRef.current + 0.05, 1);
      const animatedValue = Math.floor(progressRef.current * totalcount);

      const fontSize = getFontSize(chart);

      ctx.font = `bold ${fontSize}px Inter, sans-serif`;
      ctx.fillStyle = `rgba(9,81,236, ${progressRef.current})`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.fillText(animatedValue.toLocaleString(), x, y);

      ctx.restore();

      if (progressRef.current < 1) {
        chart.draw();
      }
    },
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 w-full">
      <h3 className="text-base font-bold mb-3 text-center">
        Today Borrow Status
      </h3>

      {borrowData.length > 0 ? (
        <div className="mx-auto flex justify-center h-70 w-75">
          <Doughnut data={data} plugins={[centerTextPlugin]} />
        </div>
      ) : (
        <p className="text-center text-gray-500 py-10">No Data</p>
      )}

      <div className="mt-4 space-y-2">
        {borrowData.map((item, index) => {
          const percentage = ((item.count / totalcount) * 100).toFixed(1);

          return (
            <div
              key={index}
              className="flex items-center justify-between text-sm"
            >
              <div className="flex items-center truncate">
                <div
                  className="w-3 h-3 rounded mr-2"
                  style={{ backgroundColor: colors[index % colors.length] }}
                ></div>

                <span className="truncate text-gray-700 capitalize">
                  {item._id}
                </span>
              </div>

              <span className="font-medium text-gray-900 text-xs">
                {percentage}%
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex justify-between text-xs">
        <div className="text-center">
          <div className="font-semibold">{borrowData.length}</div>
          <div className="text-gray-500">Categories</div>
        </div>

        <div className="text-center">
          <div className="font-semibold">{totalcount.toLocaleString()}</div>
          <div className="text-gray-500">Total</div>
        </div>
      </div>
    </div>
  );
};

export default BorrowStatusPieChart;
