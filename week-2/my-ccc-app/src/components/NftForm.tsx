import BurnForm from "./nfts/BurnForm";
import MintForm from "./nfts/MintForm";
import TransferForm from "./nfts/TransferForm";
import ViewForm from "./nfts/ViewForm";

export default function NftForm() {
  return (
    <div className="join join-vertical w-full">
      <div className="collapse collapse-arrow join-item">
        <input type="radio" name="nft-form" defaultChecked />
        <div className="collapse-title text-start">Mint</div>
        <div className="collapse-content">
          <MintForm />
        </div>
      </div>

      <div className="collapse collapse-arrow join-item">
        <input type="radio" name="nft-form" />
        <div className="collapse-title text-start">View</div>
        <div className="collapse-content">
          <ViewForm />
        </div>
      </div>

      <div className="collapse collapse-arrow join-item">
        <input type="radio" name="nft-form" />
        <div className="collapse-title text-start">Transfer</div>
        <div className="collapse-content">
          <TransferForm />
        </div>
      </div>

      <div className="collapse collapse-arrow join-item">
        <input type="radio" name="nft-form" />
        <div className="collapse-title text-start">Burn</div>
        <div className="collapse-content">
          <BurnForm />
        </div>
      </div>
    </div>
  );
}
