import IssueForm from "./tokens/IssueForm";
import TransferForm from "./tokens/TransferForm";
import ViewForm from "./tokens/ViewForm";

export default function TokenForm() {
  return (
    <div className="join join-vertical w-full">
      <div className="collapse collapse-arrow join-item border">
        <input type="radio" name="token-form" defaultChecked />
        <div className="collapse-title text-start dark:font-bold not-dark:text-base-content">Issue</div>
        <div className="collapse-content">
          <IssueForm />
        </div>
      </div>

      <div className="collapse collapse-arrow join-item border-x border-y-0">
        <input type="radio" name="token-form" />
        <div className="collapse-title text-start dark:font-bold not-dark:text-base-content">View</div>
        <div className="collapse-content">
          <ViewForm />
        </div>
      </div>

      <div className="collapse collapse-arrow join-item border">
        <input type="radio" name="token-form" />
        <div className="collapse-title text-start dark:font-bold not-dark:text-base-content">Transfer</div>
        <div className="collapse-content">
          <TransferForm />
        </div>
      </div>
    </div>
  );
}
