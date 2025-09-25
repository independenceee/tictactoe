"use server";

import Pusher from "pusher";
import {
    NEXT_PUBLIC_PUSHER_APP_KEY,
    NEXT_PUBLIC_PUSHER_CLUSTER,
    PUSHER_APP_ID,
    PUSHER_SECRET,
} from "~/constants/enviroments.constant";

const pusher = new Pusher({
    appId: PUSHER_APP_ID,
    secret: PUSHER_SECRET,
    key: NEXT_PUBLIC_PUSHER_APP_KEY,
    cluster: NEXT_PUBLIC_PUSHER_CLUSTER,
    useTLS: true,
});

export const move = async ({ id, index, player }: { id: string; index: number; player: string }): Promise<void> => {
    await pusher.trigger(`game-${id}`, "move", {
        index: index,
        player: player,
    });
};

export const reset = async ({ id }: { id: string }): Promise<void> => {
    await pusher.trigger(`game-${id}`, "reset", {});
};
