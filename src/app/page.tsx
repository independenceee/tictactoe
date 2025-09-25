"use client";

import { useEffect, useState } from "react";
import Pusher from "pusher-js";
import { move, reset } from "~/services/pusher.service";

export default function TicTacToe() {
    const [board, setBoard] = useState(Array(9).fill(null));
    const [isXTurn, setIsXTurn] = useState(true);
    const [winner, setWinner] = useState<string | null>(null);
    const [player, setPlayer] = useState<string | null>(null);
    const [gameId] = useState("1");

    useEffect(() => {
        const pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_APP_KEY!, {
            cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
        });
        const channel = pusher.subscribe(`game-${gameId}`);

        channel.bind("move", (data: { index: number; player: string }) => {
            setBoard((prev) => {
                const newBoard = [...prev];
                newBoard[data.index] = data.player;
                return newBoard;
            });
            setIsXTurn(data.player === "X" ? false : true);
            checkWinner();
        });

        channel.bind("reset", () => {
            setBoard(Array(9).fill(null));
            setWinner(null);
            setIsXTurn(true);
        });

        return () => {
            pusher.unsubscribe(`game-${gameId}`);
            pusher.disconnect();
        };
    }, [gameId]);

    // Xử lý click ô
    const handleClick = async (index: number) => {
        if (board[index] || winner || !player || (player === "X" && !isXTurn) || (player === "O" && isXTurn)) return;

        const newBoard = [...board];
        newBoard[index] = player;
        setBoard(newBoard);
        setIsXTurn(!isXTurn);

        // Gửi move qua Server Action
        await move({ id: gameId, index, player });
        checkWinner();
    };

    // Kiểm tra người thắng
    const checkWinner = () => {
        const winPatterns = [
            [0, 1, 2],
            [3, 4, 5],
            [6, 7, 8], // Hàng
            [0, 3, 6],
            [1, 4, 7],
            [2, 5, 8], // Cột
            [0, 4, 8],
            [2, 4, 6], // Chéo
        ];

        for (const pattern of winPatterns) {
            const [a, b, c] = pattern;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                setWinner(board[a]);
                return;
            }
        }

        if (board.every((cell) => cell)) setWinner("Draw");
    };

    // Reset game
    const handleReset = async () => {
        await reset({ id: gameId });
    };

    // Chọn người chơi
    const selectPlayer = (selected: "X" | "O") => {
        if (!player && !board.some((cell) => cell)) {
            setPlayer(selected);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
            <h1 className="text-3xl font-bold mb-4">Tic-tac-toe</h1>
            <p>Game ID: {gameId}</p>
            {!player && (
                <div className="mb-4">
                    <button
                        className="px-4 py-2 bg-blue-500 text-white rounded mr-2"
                        onClick={() => selectPlayer("X")}
                        disabled={board.some((cell) => cell)}
                    >
                        Play as X
                    </button>
                    <button
                        className="px-4 py-2 bg-red-500 text-white rounded"
                        onClick={() => selectPlayer("O")}
                        disabled={board.some((cell) => cell)}
                    >
                        Play as O
                    </button>
                </div>
            )}
            {player && <p>You are: {player}</p>}
            <div className="grid grid-cols-3 gap-2 w-64">
                {board.map((cell, index) => (
                    <button
                        key={index}
                        className="w-20 h-20 bg-white border border-gray-300 text-2xl font-bold"
                        onClick={() => handleClick(index)}
                        disabled={!!cell || !!winner}
                    >
                        {cell}
                    </button>
                ))}
            </div>
            {winner && (
                <div className="mt-4">
                    <p className="text-xl">{winner === "Draw" ? "It's a draw!" : `${winner} wins!`}</p>
                    <button className="mt-2 px-4 py-2 bg-green-500 text-white rounded" onClick={handleReset}>
                        Play Again
                    </button>
                </div>
            )}
        </div>
    );
}
