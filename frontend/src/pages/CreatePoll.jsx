import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { API } from "../context/AuthContext";

export default function CreatePoll() {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [tags, setTags] = useState("");
  const [expiresIn, setExpiresIn] = useState(24);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const addOption = () => {
    if (options.length < 6) setOptions([...options, ""]);
  };

  const updateOption = (index, value) => {
    const updated = [...options];
    updated[index] = value;
    setOptions(updated);
  };

  const removeOption = (index) => {
    if (options.length > 2) setOptions(options.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validOptions = options.filter((o) => o.trim());
    if (validOptions.length < 2) return toast.error("Add at least 2 options");
    if (!question.trim()) return toast.error("Question is required");

    setLoading(true);
    try {
      const { data } = await axios.post(`${API}/api/polls`, {
        question: question.trim(),
        options: validOptions,
        tags: tags ? tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
        expiresIn: Number(expiresIn),
      });
      toast.success("Poll created! 🎉");
      navigate(`/poll/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create poll");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-2">Create Poll</h1>
      <p className="text-white/40 mb-10">Ask the dev community anything</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card">
          <label className="text-sm text-white/50 mb-1.5 block">Your Question *</label>
          <textarea
            className="input resize-none h-24"
            placeholder="e.g. Which state management is better in 2024: Redux or Zustand?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            required
          />
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm text-white/50">Options *</label>
            <span className="text-xs text-white/30 font-mono">{options.length}/6</span>
          </div>

          <div className="space-y-2.5">
            {options.map((opt, i) => (
              <div key={i} className="flex gap-2 items-center">
                <span className="text-white/20 font-mono text-sm w-5">{i + 1}.</span>
                <input
                  type="text"
                  className="input flex-1"
                  placeholder={`Option ${i + 1}`}
                  value={opt}
                  onChange={(e) => updateOption(i, e.target.value)}
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeOption(i)}
                    className="text-white/20 hover:text-red-400 transition-colors text-lg"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>

          {options.length < 6 && (
            <button
              type="button"
              onClick={addOption}
              className="mt-3 text-sm text-brand-500 hover:text-brand-400 transition-colors"
            >
              + Add option
            </button>
          )}
        </div>

        <div className="card space-y-4">
          <div>
            <label className="text-sm text-white/50 mb-1.5 block">Tags (comma separated)</label>
            <input
              type="text"
              className="input"
              placeholder="react, nodejs, career"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm text-white/50 mb-1.5 block">Expires in</label>
            <select
              className="input"
              value={expiresIn}
              onChange={(e) => setExpiresIn(e.target.value)}
            >
              <option value={1}>1 hour</option>
              <option value={6}>6 hours</option>
              <option value={24}>24 hours</option>
              <option value={72}>3 days</option>
              <option value={168}>1 week</option>
            </select>
          </div>
        </div>

        <button type="submit" className="btn-primary w-full py-3 text-base" disabled={loading}>
          {loading ? "Creating..." : "Publish Poll 🚀"}
        </button>
      </form>
    </div>
  );
}
