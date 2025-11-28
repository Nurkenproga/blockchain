let signer;
let contract;

// === YOUR CONTRACT ADDRESS ===
const contractAddress = "0x5BFAAEF527f11F3df5F63F9fdE0Fe88dB2De7C13";

// === ABI FROM REMIX ===
const ABI = [
    {
        "anonymous": false,
        "inputs": [
            { "indexed": false, "internalType": "address", "name": "player", "type": "address" },
            { "indexed": false, "internalType": "uint8", "name": "userMove", "type": "uint8" },
            { "indexed": false, "internalType": "uint8", "name": "computerMove", "type": "uint8" },
            { "indexed": false, "internalType": "string", "name": "result", "type": "string" },
            { "indexed": false, "internalType": "uint256", "name": "payout", "type": "uint256" }
        ],
        "name": "GamePlayed",
        "type": "event"
    },
    {
        "inputs": [
            { "internalType": "uint8", "name": "userMove", "type": "uint8" }
        ],
        "name": "play",
        "outputs": [
            { "internalType": "string", "name": "", "type": "string" },
            { "internalType": "uint8", "name": "", "type": "uint8" },
            { "internalType": "uint8", "name": "", "type": "uint8" }
        ],
        "stateMutability": "payable",
        "type": "function"
    }
];

// DOM
const result_p = document.querySelector('.result > p');
const rock_div = document.getElementById('r');
const paper_div = document.getElementById('p');
const scissors_div = document.getElementById('s');
const walletAddressText = document.getElementById("walletAddress");

// Connect wallet
document.getElementById("connectBtn").onclick = async () => {
    if (!window.ethereum) {
        alert("Install MetaMask first, bro.");
        return;
    }

    const provider = new ethers.providers.Web3Provider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    signer = provider.getSigner();
    walletAddressText.innerText = "Wallet: " + await signer.getAddress();

    contract = new ethers.Contract(contractAddress, ABI, signer);
};

// convert UI to number
function mapChoiceToNumber(choice) {
    if (choice === 'r') return 0;
    if (choice === 'p') return 1;
    return 2;
}

// PLAY on blockchain
async function playOnChain(move) {
    if (!contract) {
        alert("Connect wallet first!");
        return;
    }

    result_p.innerHTML = "Waiting for blockchain... ⏳";

    try {
        const tx = await contract.play(
            mapChoiceToNumber(move),
            { value: ethers.utils.parseEther("0.0001") }
        );

        const receipt = await tx.wait();

        const iface = new ethers.utils.Interface(ABI);
        let event;

        for (let log of receipt.logs) {
            try {
                event = iface.parseLog(log);
                if (event.name === "GamePlayed") break;
            } catch {}
        }

        if (!event) {
            result_p.innerHTML = "Event not found ❌";
            return;
        }

        const moves = ["Rock", "Paper", "Scissors"];
        result_p.innerHTML =
            `You played ${moves[mapChoiceToNumber(move)]} — Computer played ${moves[event.args.computerMove]} → <b>${event.args.result.toUpperCase()}</b>`;
    } catch (err) {
        console.log(err);
        result_p.innerHTML = "Transaction failed ❌";
    }
}

rock_div.onclick = () => playOnChain('r');
paper_div.onclick = () => playOnChain('p');
scissors_div.onclick = () => playOnChain('s');
