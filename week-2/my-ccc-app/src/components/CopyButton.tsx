import { Copy } from "@gravity-ui/icons";
import { toast } from "react-toastify";

export default function CopyButton(props: { data: string }) {
  const { data } = props;

  return (
    <button
      className="btn btn-circle btn-ghost btn-xs"
      title="Copy to Clipboard"
      onClick={() => {
        navigator.clipboard.writeText(data);
        toast(`Copied ${data}`, { type: "info" });
      }}
    >
      <Copy />
    </button>
  );
}
