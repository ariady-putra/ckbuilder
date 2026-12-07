import IssueForm from "./tokens/IssueForm";
import TransferForm from "./tokens/TransferForm";
import ViewForm from "./tokens/ViewForm";

export default function TokenForm() {
  return (
    <div className="join join-vertical w-full">
      <div className="collapse collapse-arrow join-item">
        <input type="radio" name="token-form" defaultChecked />
        <div className="collapse-title text-start">Issue</div>
        <div className="collapse-content">
          <IssueForm />
        </div>
      </div>

      <div className="collapse collapse-arrow join-item">
        <input type="radio" name="token-form" />
        <div className="collapse-title text-start">View</div>
        <div className="collapse-content">
          <ViewForm />
        </div>
      </div>

      <div className="collapse collapse-arrow join-item">
        <input type="radio" name="token-form" />
        <div className="collapse-title text-start">Transfer</div>
        <div className="collapse-content">
          <TransferForm />
        </div>
      </div>
    </div>
  );
}
