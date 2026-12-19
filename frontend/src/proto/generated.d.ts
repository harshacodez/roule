import * as $protobuf from "protobufjs";
import Long = require("long");
/** Namespace chat. */
export namespace chat {

    /** Properties of a Chat. */
    interface IChat {

        /** Chat name */
        name?: (string|null);

        /** Chat message */
        message?: (string|null);

        /** Chat uid */
        uid?: (string|null);
    }

    /** Represents a Chat. */
    class Chat implements IChat {

        /**
         * Constructs a new Chat.
         * @param [properties] Properties to set
         */
        constructor(properties?: chat.IChat);

        /** Chat name. */
        public name: string;

        /** Chat message. */
        public message: string;

        /** Chat uid. */
        public uid: string;

        /**
         * Creates a new Chat instance using the specified properties.
         * @param [properties] Properties to set
         * @returns Chat instance
         */
        public static create(properties?: chat.IChat): chat.Chat;

        /**
         * Encodes the specified Chat message. Does not implicitly {@link chat.Chat.verify|verify} messages.
         * @param message Chat message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: chat.IChat, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified Chat message, length delimited. Does not implicitly {@link chat.Chat.verify|verify} messages.
         * @param message Chat message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: chat.IChat, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a Chat message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns Chat
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): chat.Chat;

        /**
         * Decodes a Chat message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns Chat
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): chat.Chat;

        /**
         * Verifies a Chat message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a Chat message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns Chat
         */
        public static fromObject(object: { [k: string]: any }): chat.Chat;

        /**
         * Creates a plain object from a Chat message. Also converts values to other types if specified.
         * @param message Chat
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: chat.Chat, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this Chat to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for Chat
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }
}

/** Namespace game. */
export namespace game {

    /** Properties of a Win. */
    interface IWin {

        /** Win playerUid */
        playerUid?: (string|null);

        /** Win winnerList */
        winnerList?: (string[]|null);
    }

    /** Represents a Win. */
    class Win implements IWin {

        /**
         * Constructs a new Win.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.IWin);

        /** Win playerUid. */
        public playerUid: string;

        /** Win winnerList. */
        public winnerList: string[];

        /**
         * Creates a new Win instance using the specified properties.
         * @param [properties] Properties to set
         * @returns Win instance
         */
        public static create(properties?: game.IWin): game.Win;

        /**
         * Encodes the specified Win message. Does not implicitly {@link game.Win.verify|verify} messages.
         * @param message Win message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.IWin, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified Win message, length delimited. Does not implicitly {@link game.Win.verify|verify} messages.
         * @param message Win message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.IWin, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a Win message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns Win
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.Win;

        /**
         * Decodes a Win message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns Win
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.Win;

        /**
         * Verifies a Win message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a Win message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns Win
         */
        public static fromObject(object: { [k: string]: any }): game.Win;

        /**
         * Creates a plain object from a Win message. Also converts values to other types if specified.
         * @param message Win
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.Win, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this Win to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for Win
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a Player. */
    interface IPlayer {

        /** Player name */
        name?: (string|null);

        /** Player uid */
        uid?: (string|null);

        /** Player image */
        image?: (string|null);

        /** Player color */
        color?: (string|null);

        /** Player score */
        score?: (number|null);

        /** Player round */
        round?: (number|null);

        /** Player money */
        money?: (number|null);

        /** Player owns */
        owns?: (number[]|null);

        /** Player position */
        position?: (number|null);

        /** Player isOnline */
        isOnline?: (boolean|null);

        /** Player isBankrupt */
        isBankrupt?: (boolean|null);

        /** Player votedPlayers */
        votedPlayers?: (string[]|null);

        /** Player isKicked */
        isKicked?: (boolean|null);

        /** Player isBot */
        isBot?: (boolean|null);

        /** Player token */
        token?: (string|null);

        /** Player dice */
        dice?: (string|null);

        /** Player deck */
        deck?: (string|null);
    }

    /** Represents a Player. */
    class Player implements IPlayer {

        /**
         * Constructs a new Player.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.IPlayer);

        /** Player name. */
        public name: string;

        /** Player uid. */
        public uid: string;

        /** Player image. */
        public image: string;

        /** Player color. */
        public color: string;

        /** Player score. */
        public score: number;

        /** Player round. */
        public round?: (number|null);

        /** Player money. */
        public money?: (number|null);

        /** Player owns. */
        public owns: number[];

        /** Player position. */
        public position: number;

        /** Player isOnline. */
        public isOnline: boolean;

        /** Player isBankrupt. */
        public isBankrupt: boolean;

        /** Player votedPlayers. */
        public votedPlayers: string[];

        /** Player isKicked. */
        public isKicked: boolean;

        /** Player isBot. */
        public isBot: boolean;

        /** Player token. */
        public token: string;

        /** Player dice. */
        public dice: string;

        /** Player deck. */
        public deck: string;

        /** Player _round. */
        public _round?: "round";

        /** Player _money. */
        public _money?: "money";

        /**
         * Creates a new Player instance using the specified properties.
         * @param [properties] Properties to set
         * @returns Player instance
         */
        public static create(properties?: game.IPlayer): game.Player;

        /**
         * Encodes the specified Player message. Does not implicitly {@link game.Player.verify|verify} messages.
         * @param message Player message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.IPlayer, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified Player message, length delimited. Does not implicitly {@link game.Player.verify|verify} messages.
         * @param message Player message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.IPlayer, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a Player message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns Player
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.Player;

        /**
         * Decodes a Player message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns Player
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.Player;

        /**
         * Verifies a Player message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a Player message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns Player
         */
        public static fromObject(object: { [k: string]: any }): game.Player;

        /**
         * Creates a plain object from a Player message. Also converts values to other types if specified.
         * @param message Player
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.Player, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this Player to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for Player
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a Score. */
    interface IScore {

        /** Score uid */
        uid?: (string|null);

        /** Score score */
        score?: (number|null);
    }

    /** Represents a Score. */
    class Score implements IScore {

        /**
         * Constructs a new Score.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.IScore);

        /** Score uid. */
        public uid: string;

        /** Score score. */
        public score: number;

        /**
         * Creates a new Score instance using the specified properties.
         * @param [properties] Properties to set
         * @returns Score instance
         */
        public static create(properties?: game.IScore): game.Score;

        /**
         * Encodes the specified Score message. Does not implicitly {@link game.Score.verify|verify} messages.
         * @param message Score message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.IScore, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified Score message, length delimited. Does not implicitly {@link game.Score.verify|verify} messages.
         * @param message Score message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.IScore, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a Score message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns Score
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.Score;

        /**
         * Decodes a Score message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns Score
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.Score;

        /**
         * Verifies a Score message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a Score message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns Score
         */
        public static fromObject(object: { [k: string]: any }): game.Score;

        /**
         * Creates a plain object from a Score message. Also converts values to other types if specified.
         * @param message Score
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.Score, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this Score to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for Score
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a trade. */
    interface Itrade {

        /** trade payer */
        payer?: (string|null);

        /** trade receiver */
        receiver?: (string|null);

        /** trade payerMoney */
        payerMoney?: (number|null);

        /** trade receiverMoney */
        receiverMoney?: (number|null);

        /** trade payerOwns */
        payerOwns?: (number[]|null);

        /** trade receiverOwns */
        receiverOwns?: (number[]|null);

        /** trade tradeType */
        tradeType?: (string|null);

        /** trade tradeId */
        tradeId?: (string|null);

        /** trade tradeStatus */
        tradeStatus?: (string|null);
    }

    /** Represents a trade. */
    class trade implements Itrade {

        /**
         * Constructs a new trade.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.Itrade);

        /** trade payer. */
        public payer: string;

        /** trade receiver. */
        public receiver: string;

        /** trade payerMoney. */
        public payerMoney?: (number|null);

        /** trade receiverMoney. */
        public receiverMoney?: (number|null);

        /** trade payerOwns. */
        public payerOwns: number[];

        /** trade receiverOwns. */
        public receiverOwns: number[];

        /** trade tradeType. */
        public tradeType: string;

        /** trade tradeId. */
        public tradeId: string;

        /** trade tradeStatus. */
        public tradeStatus: string;

        /** trade _payerMoney. */
        public _payerMoney?: "payerMoney";

        /** trade _receiverMoney. */
        public _receiverMoney?: "receiverMoney";

        /**
         * Creates a new trade instance using the specified properties.
         * @param [properties] Properties to set
         * @returns trade instance
         */
        public static create(properties?: game.Itrade): game.trade;

        /**
         * Encodes the specified trade message. Does not implicitly {@link game.trade.verify|verify} messages.
         * @param message trade message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.Itrade, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified trade message, length delimited. Does not implicitly {@link game.trade.verify|verify} messages.
         * @param message trade message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.Itrade, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a trade message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns trade
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.trade;

        /**
         * Decodes a trade message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns trade
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.trade;

        /**
         * Verifies a trade message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a trade message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns trade
         */
        public static fromObject(object: { [k: string]: any }): game.trade;

        /**
         * Creates a plain object from a trade message. Also converts values to other types if specified.
         * @param message trade
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.trade, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this trade to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for trade
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a CardUpdate. */
    interface ICardUpdate {

        /** CardUpdate position */
        position?: (number|null);

        /** CardUpdate level */
        level?: (number|null);
    }

    /** Represents a CardUpdate. */
    class CardUpdate implements ICardUpdate {

        /**
         * Constructs a new CardUpdate.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.ICardUpdate);

        /** CardUpdate position. */
        public position: number;

        /** CardUpdate level. */
        public level: number;

        /**
         * Creates a new CardUpdate instance using the specified properties.
         * @param [properties] Properties to set
         * @returns CardUpdate instance
         */
        public static create(properties?: game.ICardUpdate): game.CardUpdate;

        /**
         * Encodes the specified CardUpdate message. Does not implicitly {@link game.CardUpdate.verify|verify} messages.
         * @param message CardUpdate message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.ICardUpdate, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified CardUpdate message, length delimited. Does not implicitly {@link game.CardUpdate.verify|verify} messages.
         * @param message CardUpdate message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.ICardUpdate, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a CardUpdate message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns CardUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.CardUpdate;

        /**
         * Decodes a CardUpdate message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns CardUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.CardUpdate;

        /**
         * Verifies a CardUpdate message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a CardUpdate message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns CardUpdate
         */
        public static fromObject(object: { [k: string]: any }): game.CardUpdate;

        /**
         * Creates a plain object from a CardUpdate message. Also converts values to other types if specified.
         * @param message CardUpdate
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.CardUpdate, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this CardUpdate to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for CardUpdate
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a moneyUpdate. */
    interface ImoneyUpdate {

        /** moneyUpdate playerUid */
        playerUid?: (string|null);

        /** moneyUpdate money */
        money?: (number|null);

        /** moneyUpdate isSpecial */
        isSpecial?: (number|null);
    }

    /** Represents a moneyUpdate. */
    class moneyUpdate implements ImoneyUpdate {

        /**
         * Constructs a new moneyUpdate.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.ImoneyUpdate);

        /** moneyUpdate playerUid. */
        public playerUid: string;

        /** moneyUpdate money. */
        public money?: (number|null);

        /** moneyUpdate isSpecial. */
        public isSpecial?: (number|null);

        /** moneyUpdate _money. */
        public _money?: "money";

        /** moneyUpdate _isSpecial. */
        public _isSpecial?: "isSpecial";

        /**
         * Creates a new moneyUpdate instance using the specified properties.
         * @param [properties] Properties to set
         * @returns moneyUpdate instance
         */
        public static create(properties?: game.ImoneyUpdate): game.moneyUpdate;

        /**
         * Encodes the specified moneyUpdate message. Does not implicitly {@link game.moneyUpdate.verify|verify} messages.
         * @param message moneyUpdate message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.ImoneyUpdate, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified moneyUpdate message, length delimited. Does not implicitly {@link game.moneyUpdate.verify|verify} messages.
         * @param message moneyUpdate message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.ImoneyUpdate, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a moneyUpdate message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns moneyUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.moneyUpdate;

        /**
         * Decodes a moneyUpdate message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns moneyUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.moneyUpdate;

        /**
         * Verifies a moneyUpdate message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a moneyUpdate message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns moneyUpdate
         */
        public static fromObject(object: { [k: string]: any }): game.moneyUpdate;

        /**
         * Creates a plain object from a moneyUpdate message. Also converts values to other types if specified.
         * @param message moneyUpdate
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.moneyUpdate, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this moneyUpdate to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for moneyUpdate
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a multiPlayerMoneyUpdate. */
    interface ImultiPlayerMoneyUpdate {

        /** multiPlayerMoneyUpdate moneyUpdates */
        moneyUpdates?: (game.ImoneyUpdate[]|null);
    }

    /** Represents a multiPlayerMoneyUpdate. */
    class multiPlayerMoneyUpdate implements ImultiPlayerMoneyUpdate {

        /**
         * Constructs a new multiPlayerMoneyUpdate.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.ImultiPlayerMoneyUpdate);

        /** multiPlayerMoneyUpdate moneyUpdates. */
        public moneyUpdates: game.ImoneyUpdate[];

        /**
         * Creates a new multiPlayerMoneyUpdate instance using the specified properties.
         * @param [properties] Properties to set
         * @returns multiPlayerMoneyUpdate instance
         */
        public static create(properties?: game.ImultiPlayerMoneyUpdate): game.multiPlayerMoneyUpdate;

        /**
         * Encodes the specified multiPlayerMoneyUpdate message. Does not implicitly {@link game.multiPlayerMoneyUpdate.verify|verify} messages.
         * @param message multiPlayerMoneyUpdate message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.ImultiPlayerMoneyUpdate, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified multiPlayerMoneyUpdate message, length delimited. Does not implicitly {@link game.multiPlayerMoneyUpdate.verify|verify} messages.
         * @param message multiPlayerMoneyUpdate message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.ImultiPlayerMoneyUpdate, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a multiPlayerMoneyUpdate message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns multiPlayerMoneyUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.multiPlayerMoneyUpdate;

        /**
         * Decodes a multiPlayerMoneyUpdate message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns multiPlayerMoneyUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.multiPlayerMoneyUpdate;

        /**
         * Verifies a multiPlayerMoneyUpdate message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a multiPlayerMoneyUpdate message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns multiPlayerMoneyUpdate
         */
        public static fromObject(object: { [k: string]: any }): game.multiPlayerMoneyUpdate;

        /**
         * Creates a plain object from a multiPlayerMoneyUpdate message. Also converts values to other types if specified.
         * @param message multiPlayerMoneyUpdate
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.multiPlayerMoneyUpdate, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this multiPlayerMoneyUpdate to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for multiPlayerMoneyUpdate
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a positionStatus. */
    interface IpositionStatus {

        /** positionStatus position */
        position?: (number|null);

        /** positionStatus level */
        level?: (number|null);
    }

    /** Represents a positionStatus. */
    class positionStatus implements IpositionStatus {

        /**
         * Constructs a new positionStatus.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.IpositionStatus);

        /** positionStatus position. */
        public position?: (number|null);

        /** positionStatus level. */
        public level?: (number|null);

        /** positionStatus _position. */
        public _position?: "position";

        /** positionStatus _level. */
        public _level?: "level";

        /**
         * Creates a new positionStatus instance using the specified properties.
         * @param [properties] Properties to set
         * @returns positionStatus instance
         */
        public static create(properties?: game.IpositionStatus): game.positionStatus;

        /**
         * Encodes the specified positionStatus message. Does not implicitly {@link game.positionStatus.verify|verify} messages.
         * @param message positionStatus message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.IpositionStatus, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified positionStatus message, length delimited. Does not implicitly {@link game.positionStatus.verify|verify} messages.
         * @param message positionStatus message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.IpositionStatus, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a positionStatus message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns positionStatus
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.positionStatus;

        /**
         * Decodes a positionStatus message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns positionStatus
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.positionStatus;

        /**
         * Verifies a positionStatus message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a positionStatus message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns positionStatus
         */
        public static fromObject(object: { [k: string]: any }): game.positionStatus;

        /**
         * Creates a plain object from a positionStatus message. Also converts values to other types if specified.
         * @param message positionStatus
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.positionStatus, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this positionStatus to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for positionStatus
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a level. */
    interface Ilevel {

        /** level position */
        position?: (number|null);

        /** level levelType */
        levelType?: (string|null);
    }

    /** Represents a level. */
    class level implements Ilevel {

        /**
         * Constructs a new level.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.Ilevel);

        /** level position. */
        public position: number;

        /** level levelType. */
        public levelType: string;

        /**
         * Creates a new level instance using the specified properties.
         * @param [properties] Properties to set
         * @returns level instance
         */
        public static create(properties?: game.Ilevel): game.level;

        /**
         * Encodes the specified level message. Does not implicitly {@link game.level.verify|verify} messages.
         * @param message level message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.Ilevel, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified level message, length delimited. Does not implicitly {@link game.level.verify|verify} messages.
         * @param message level message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.Ilevel, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a level message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns level
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.level;

        /**
         * Decodes a level message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns level
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.level;

        /**
         * Verifies a level message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a level message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns level
         */
        public static fromObject(object: { [k: string]: any }): game.level;

        /**
         * Creates a plain object from a level message. Also converts values to other types if specified.
         * @param message level
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.level, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this level to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for level
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a CardDraw. */
    interface ICardDraw {

        /** CardDraw playerId */
        playerId?: (string|null);

        /** CardDraw drawnCards */
        drawnCards?: (string[]|null);

        /** CardDraw noOfCards */
        noOfCards?: (number|null);

        /** CardDraw penalty */
        penalty?: (boolean|null);
    }

    /** Represents a CardDraw. */
    class CardDraw implements ICardDraw {

        /**
         * Constructs a new CardDraw.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.ICardDraw);

        /** CardDraw playerId. */
        public playerId: string;

        /** CardDraw drawnCards. */
        public drawnCards: string[];

        /** CardDraw noOfCards. */
        public noOfCards: number;

        /** CardDraw penalty. */
        public penalty: boolean;

        /**
         * Creates a new CardDraw instance using the specified properties.
         * @param [properties] Properties to set
         * @returns CardDraw instance
         */
        public static create(properties?: game.ICardDraw): game.CardDraw;

        /**
         * Encodes the specified CardDraw message. Does not implicitly {@link game.CardDraw.verify|verify} messages.
         * @param message CardDraw message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.ICardDraw, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified CardDraw message, length delimited. Does not implicitly {@link game.CardDraw.verify|verify} messages.
         * @param message CardDraw message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.ICardDraw, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a CardDraw message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns CardDraw
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.CardDraw;

        /**
         * Decodes a CardDraw message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns CardDraw
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.CardDraw;

        /**
         * Verifies a CardDraw message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a CardDraw message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns CardDraw
         */
        public static fromObject(object: { [k: string]: any }): game.CardDraw;

        /**
         * Creates a plain object from a CardDraw message. Also converts values to other types if specified.
         * @param message CardDraw
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.CardDraw, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this CardDraw to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for CardDraw
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of an Uno. */
    interface IUno {

        /** Uno playerUid */
        playerUid?: (string|null);

        /** Uno playedCard */
        playedCard?: (string|null);

        /** Uno actionType */
        actionType?: (string|null);

        /** Uno rotationRequired */
        rotationRequired?: (boolean|null);

        /** Uno nextPlayer */
        nextPlayer?: (string|null);

        /** Uno currentColor */
        currentColor?: (string|null);

        /** Uno cardDraw */
        cardDraw?: (game.ICardDraw|null);

        /** Uno aggregate */
        aggregate?: (number|null);

        /** Uno unoWin */
        unoWin?: (game.IWin|null);

        /** Uno saidUnoPlayerUid */
        saidUnoPlayerUid?: (string|null);
    }

    /** Represents an Uno. */
    class Uno implements IUno {

        /**
         * Constructs a new Uno.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.IUno);

        /** Uno playerUid. */
        public playerUid: string;

        /** Uno playedCard. */
        public playedCard: string;

        /** Uno actionType. */
        public actionType: string;

        /** Uno rotationRequired. */
        public rotationRequired?: (boolean|null);

        /** Uno nextPlayer. */
        public nextPlayer?: (string|null);

        /** Uno currentColor. */
        public currentColor?: (string|null);

        /** Uno cardDraw. */
        public cardDraw?: (game.ICardDraw|null);

        /** Uno aggregate. */
        public aggregate?: (number|null);

        /** Uno unoWin. */
        public unoWin?: (game.IWin|null);

        /** Uno saidUnoPlayerUid. */
        public saidUnoPlayerUid?: (string|null);

        /** Uno _rotationRequired. */
        public _rotationRequired?: "rotationRequired";

        /** Uno _nextPlayer. */
        public _nextPlayer?: "nextPlayer";

        /** Uno _currentColor. */
        public _currentColor?: "currentColor";

        /** Uno _cardDraw. */
        public _cardDraw?: "cardDraw";

        /** Uno _aggregate. */
        public _aggregate?: "aggregate";

        /** Uno _saidUnoPlayerUid. */
        public _saidUnoPlayerUid?: "saidUnoPlayerUid";

        /**
         * Creates a new Uno instance using the specified properties.
         * @param [properties] Properties to set
         * @returns Uno instance
         */
        public static create(properties?: game.IUno): game.Uno;

        /**
         * Encodes the specified Uno message. Does not implicitly {@link game.Uno.verify|verify} messages.
         * @param message Uno message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.IUno, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified Uno message, length delimited. Does not implicitly {@link game.Uno.verify|verify} messages.
         * @param message Uno message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.IUno, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes an Uno message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns Uno
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.Uno;

        /**
         * Decodes an Uno message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns Uno
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.Uno;

        /**
         * Verifies an Uno message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates an Uno message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns Uno
         */
        public static fromObject(object: { [k: string]: any }): game.Uno;

        /**
         * Creates a plain object from an Uno message. Also converts values to other types if specified.
         * @param message Uno
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.Uno, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this Uno to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for Uno
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of an UnoPlayer. */
    interface IUnoPlayer {

        /** UnoPlayer playerId */
        playerId?: (string|null);

        /** UnoPlayer hand */
        hand?: (string[]|null);
    }

    /** Represents an UnoPlayer. */
    class UnoPlayer implements IUnoPlayer {

        /**
         * Constructs a new UnoPlayer.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.IUnoPlayer);

        /** UnoPlayer playerId. */
        public playerId: string;

        /** UnoPlayer hand. */
        public hand: string[];

        /**
         * Creates a new UnoPlayer instance using the specified properties.
         * @param [properties] Properties to set
         * @returns UnoPlayer instance
         */
        public static create(properties?: game.IUnoPlayer): game.UnoPlayer;

        /**
         * Encodes the specified UnoPlayer message. Does not implicitly {@link game.UnoPlayer.verify|verify} messages.
         * @param message UnoPlayer message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.IUnoPlayer, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified UnoPlayer message, length delimited. Does not implicitly {@link game.UnoPlayer.verify|verify} messages.
         * @param message UnoPlayer message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.IUnoPlayer, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes an UnoPlayer message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns UnoPlayer
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.UnoPlayer;

        /**
         * Decodes an UnoPlayer message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns UnoPlayer
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.UnoPlayer;

        /**
         * Verifies an UnoPlayer message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates an UnoPlayer message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns UnoPlayer
         */
        public static fromObject(object: { [k: string]: any }): game.UnoPlayer;

        /**
         * Creates a plain object from an UnoPlayer message. Also converts values to other types if specified.
         * @param message UnoPlayer
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.UnoPlayer, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this UnoPlayer to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for UnoPlayer
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a LudoToken. */
    interface ILudoToken {

        /** LudoToken tokenId */
        tokenId?: (string|null);

        /** LudoToken position */
        position?: (number|null);
    }

    /** Represents a LudoToken. */
    class LudoToken implements ILudoToken {

        /**
         * Constructs a new LudoToken.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.ILudoToken);

        /** LudoToken tokenId. */
        public tokenId: string;

        /** LudoToken position. */
        public position?: (number|null);

        /** LudoToken _position. */
        public _position?: "position";

        /**
         * Creates a new LudoToken instance using the specified properties.
         * @param [properties] Properties to set
         * @returns LudoToken instance
         */
        public static create(properties?: game.ILudoToken): game.LudoToken;

        /**
         * Encodes the specified LudoToken message. Does not implicitly {@link game.LudoToken.verify|verify} messages.
         * @param message LudoToken message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.ILudoToken, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified LudoToken message, length delimited. Does not implicitly {@link game.LudoToken.verify|verify} messages.
         * @param message LudoToken message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.ILudoToken, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a LudoToken message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns LudoToken
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.LudoToken;

        /**
         * Decodes a LudoToken message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns LudoToken
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.LudoToken;

        /**
         * Verifies a LudoToken message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a LudoToken message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns LudoToken
         */
        public static fromObject(object: { [k: string]: any }): game.LudoToken;

        /**
         * Creates a plain object from a LudoToken message. Also converts values to other types if specified.
         * @param message LudoToken
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.LudoToken, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this LudoToken to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for LudoToken
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a LudoPlayer. */
    interface ILudoPlayer {

        /** LudoPlayer playerId */
        playerId?: (string|null);

        /** LudoPlayer color */
        color?: (string|null);
    }

    /** Represents a LudoPlayer. */
    class LudoPlayer implements ILudoPlayer {

        /**
         * Constructs a new LudoPlayer.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.ILudoPlayer);

        /** LudoPlayer playerId. */
        public playerId: string;

        /** LudoPlayer color. */
        public color: string;

        /**
         * Creates a new LudoPlayer instance using the specified properties.
         * @param [properties] Properties to set
         * @returns LudoPlayer instance
         */
        public static create(properties?: game.ILudoPlayer): game.LudoPlayer;

        /**
         * Encodes the specified LudoPlayer message. Does not implicitly {@link game.LudoPlayer.verify|verify} messages.
         * @param message LudoPlayer message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.ILudoPlayer, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified LudoPlayer message, length delimited. Does not implicitly {@link game.LudoPlayer.verify|verify} messages.
         * @param message LudoPlayer message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.ILudoPlayer, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a LudoPlayer message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns LudoPlayer
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.LudoPlayer;

        /**
         * Decodes a LudoPlayer message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns LudoPlayer
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.LudoPlayer;

        /**
         * Verifies a LudoPlayer message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a LudoPlayer message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns LudoPlayer
         */
        public static fromObject(object: { [k: string]: any }): game.LudoPlayer;

        /**
         * Creates a plain object from a LudoPlayer message. Also converts values to other types if specified.
         * @param message LudoPlayer
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.LudoPlayer, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this LudoPlayer to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for LudoPlayer
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a Ludo. */
    interface ILudo {

        /** Ludo actionType */
        actionType?: (string|null);

        /** Ludo ludoToken */
        ludoToken?: (game.ILudoToken|null);

        /** Ludo currentPlayer */
        currentPlayer?: (string|null);

        /** Ludo diceValue */
        diceValue?: (number|null);

        /** Ludo killedTokens */
        killedTokens?: (string[]|null);

        /** Ludo multiToken */
        multiToken?: (game.ILudoToken[]|null);

        /** Ludo currentStage */
        currentStage?: (string|null);
    }

    /** Represents a Ludo. */
    class Ludo implements ILudo {

        /**
         * Constructs a new Ludo.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.ILudo);

        /** Ludo actionType. */
        public actionType: string;

        /** Ludo ludoToken. */
        public ludoToken?: (game.ILudoToken|null);

        /** Ludo currentPlayer. */
        public currentPlayer: string;

        /** Ludo diceValue. */
        public diceValue: number;

        /** Ludo killedTokens. */
        public killedTokens: string[];

        /** Ludo multiToken. */
        public multiToken: game.ILudoToken[];

        /** Ludo currentStage. */
        public currentStage: string;

        /**
         * Creates a new Ludo instance using the specified properties.
         * @param [properties] Properties to set
         * @returns Ludo instance
         */
        public static create(properties?: game.ILudo): game.Ludo;

        /**
         * Encodes the specified Ludo message. Does not implicitly {@link game.Ludo.verify|verify} messages.
         * @param message Ludo message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.ILudo, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified Ludo message, length delimited. Does not implicitly {@link game.Ludo.verify|verify} messages.
         * @param message Ludo message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.ILudo, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a Ludo message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns Ludo
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.Ludo;

        /**
         * Decodes a Ludo message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns Ludo
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.Ludo;

        /**
         * Verifies a Ludo message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a Ludo message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns Ludo
         */
        public static fromObject(object: { [k: string]: any }): game.Ludo;

        /**
         * Creates a plain object from a Ludo message. Also converts values to other types if specified.
         * @param message Ludo
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.Ludo, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this Ludo to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for Ludo
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a FirstSixState. */
    interface IFirstSixState {

        /** FirstSixState playerId */
        playerId?: (string|null);

        /** FirstSixState color */
        color?: (string|null);

        /** FirstSixState tokens */
        tokens?: (game.ILudoToken[]|null);
    }

    /** Represents a FirstSixState. */
    class FirstSixState implements IFirstSixState {

        /**
         * Constructs a new FirstSixState.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.IFirstSixState);

        /** FirstSixState playerId. */
        public playerId: string;

        /** FirstSixState color. */
        public color: string;

        /** FirstSixState tokens. */
        public tokens: game.ILudoToken[];

        /**
         * Creates a new FirstSixState instance using the specified properties.
         * @param [properties] Properties to set
         * @returns FirstSixState instance
         */
        public static create(properties?: game.IFirstSixState): game.FirstSixState;

        /**
         * Encodes the specified FirstSixState message. Does not implicitly {@link game.FirstSixState.verify|verify} messages.
         * @param message FirstSixState message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.IFirstSixState, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified FirstSixState message, length delimited. Does not implicitly {@link game.FirstSixState.verify|verify} messages.
         * @param message FirstSixState message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.IFirstSixState, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a FirstSixState message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns FirstSixState
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.FirstSixState;

        /**
         * Decodes a FirstSixState message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns FirstSixState
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.FirstSixState;

        /**
         * Verifies a FirstSixState message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a FirstSixState message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns FirstSixState
         */
        public static fromObject(object: { [k: string]: any }): game.FirstSixState;

        /**
         * Creates a plain object from a FirstSixState message. Also converts values to other types if specified.
         * @param message FirstSixState
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.FirstSixState, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this FirstSixState to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for FirstSixState
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a DicePair. */
    interface IDicePair {

        /** DicePair dice1 */
        dice1?: (number|null);

        /** DicePair dice2 */
        dice2?: (number|null);
    }

    /** Represents a DicePair. */
    class DicePair implements IDicePair {

        /**
         * Constructs a new DicePair.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.IDicePair);

        /** DicePair dice1. */
        public dice1: number;

        /** DicePair dice2. */
        public dice2: number;

        /**
         * Creates a new DicePair instance using the specified properties.
         * @param [properties] Properties to set
         * @returns DicePair instance
         */
        public static create(properties?: game.IDicePair): game.DicePair;

        /**
         * Encodes the specified DicePair message. Does not implicitly {@link game.DicePair.verify|verify} messages.
         * @param message DicePair message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.IDicePair, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified DicePair message, length delimited. Does not implicitly {@link game.DicePair.verify|verify} messages.
         * @param message DicePair message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.IDicePair, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a DicePair message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns DicePair
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.DicePair;

        /**
         * Decodes a DicePair message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns DicePair
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.DicePair;

        /**
         * Verifies a DicePair message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a DicePair message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns DicePair
         */
        public static fromObject(object: { [k: string]: any }): game.DicePair;

        /**
         * Creates a plain object from a DicePair message. Also converts values to other types if specified.
         * @param message DicePair
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.DicePair, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this DicePair to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for DicePair
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of an AuctionStatus. */
    interface IAuctionStatus {

        /** AuctionStatus isActive */
        isActive?: (boolean|null);

        /** AuctionStatus currentBidPlayer */
        currentBidPlayer?: (string|null);

        /** AuctionStatus currentBid */
        currentBid?: (number|null);

        /** AuctionStatus bidPosition */
        bidPosition?: (number|null);
    }

    /** Represents an AuctionStatus. */
    class AuctionStatus implements IAuctionStatus {

        /**
         * Constructs a new AuctionStatus.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.IAuctionStatus);

        /** AuctionStatus isActive. */
        public isActive: boolean;

        /** AuctionStatus currentBidPlayer. */
        public currentBidPlayer: string;

        /** AuctionStatus currentBid. */
        public currentBid: number;

        /** AuctionStatus bidPosition. */
        public bidPosition: number;

        /**
         * Creates a new AuctionStatus instance using the specified properties.
         * @param [properties] Properties to set
         * @returns AuctionStatus instance
         */
        public static create(properties?: game.IAuctionStatus): game.AuctionStatus;

        /**
         * Encodes the specified AuctionStatus message. Does not implicitly {@link game.AuctionStatus.verify|verify} messages.
         * @param message AuctionStatus message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.IAuctionStatus, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified AuctionStatus message, length delimited. Does not implicitly {@link game.AuctionStatus.verify|verify} messages.
         * @param message AuctionStatus message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.IAuctionStatus, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes an AuctionStatus message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns AuctionStatus
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.AuctionStatus;

        /**
         * Decodes an AuctionStatus message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns AuctionStatus
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.AuctionStatus;

        /**
         * Verifies an AuctionStatus message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates an AuctionStatus message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns AuctionStatus
         */
        public static fromObject(object: { [k: string]: any }): game.AuctionStatus;

        /**
         * Creates a plain object from an AuctionStatus message. Also converts values to other types if specified.
         * @param message AuctionStatus
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.AuctionStatus, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this AuctionStatus to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for AuctionStatus
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a jailAggregate. */
    interface IjailAggregate {

        /** jailAggregate aggregate */
        aggregate?: (number|null);

        /** jailAggregate playerUid */
        playerUid?: (string|null);
    }

    /** Represents a jailAggregate. */
    class jailAggregate implements IjailAggregate {

        /**
         * Constructs a new jailAggregate.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.IjailAggregate);

        /** jailAggregate aggregate. */
        public aggregate: number;

        /** jailAggregate playerUid. */
        public playerUid: string;

        /**
         * Creates a new jailAggregate instance using the specified properties.
         * @param [properties] Properties to set
         * @returns jailAggregate instance
         */
        public static create(properties?: game.IjailAggregate): game.jailAggregate;

        /**
         * Encodes the specified jailAggregate message. Does not implicitly {@link game.jailAggregate.verify|verify} messages.
         * @param message jailAggregate message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.IjailAggregate, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified jailAggregate message, length delimited. Does not implicitly {@link game.jailAggregate.verify|verify} messages.
         * @param message jailAggregate message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.IjailAggregate, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a jailAggregate message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns jailAggregate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.jailAggregate;

        /**
         * Decodes a jailAggregate message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns jailAggregate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.jailAggregate;

        /**
         * Verifies a jailAggregate message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a jailAggregate message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns jailAggregate
         */
        public static fromObject(object: { [k: string]: any }): game.jailAggregate;

        /**
         * Creates a plain object from a jailAggregate message. Also converts values to other types if specified.
         * @param message jailAggregate
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.jailAggregate, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this jailAggregate to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for jailAggregate
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a GameInfo. */
    interface IGameInfo {

        /** GameInfo gameId */
        gameId?: (string|null);

        /** GameInfo host */
        host?: (string|null);

        /** GameInfo players */
        players?: (game.IPlayer[]|null);

        /** GameInfo maxPlayers */
        maxPlayers?: (number|null);

        /** GameInfo joinedPlayer */
        joinedPlayer?: (game.IPlayer|null);

        /** GameInfo messageType */
        messageType?: (string|null);

        /** GameInfo didStart */
        didStart?: (boolean|null);

        /** GameInfo gameType */
        gameType?: (string|null);

        /** GameInfo shufflePlayers */
        shufflePlayers?: (boolean|null);

        /** GameInfo didEnd */
        didEnd?: (boolean|null);

        /** GameInfo currentRound */
        currentRound?: (number|null);

        /** GameInfo totalRounds */
        totalRounds?: (number|null);

        /** GameInfo currentPlayer */
        currentPlayer?: (string|null);

        /** GameInfo holidayCash */
        holidayCash?: (boolean|null);

        /** GameInfo mortgage */
        mortgage?: (boolean|null);

        /** GameInfo money */
        money?: (number|null);

        /** GameInfo currentStage */
        currentStage?: (string|null);

        /** GameInfo trades */
        trades?: (game.Itrade[]|null);

        /** GameInfo positionStatus */
        positionStatus?: (game.IpositionStatus[]|null);

        /** GameInfo handSize */
        handSize?: (number|null);

        /** GameInfo disconnectedPlayer */
        disconnectedPlayer?: (string|null);

        /** GameInfo remainingPlayers */
        remainingPlayers?: (number|null);

        /** GameInfo dice */
        dice?: (string|null);

        /** GameInfo unoPlayers */
        unoPlayers?: (game.IUnoPlayer[]|null);

        /** GameInfo topCard */
        topCard?: (string|null);

        /** GameInfo drawPile */
        drawPile?: (string[]|null);

        /** GameInfo skippedPlayers */
        skippedPlayers?: (string[]|null);

        /** GameInfo plusAggregate */
        plusAggregate?: (number|null);

        /** GameInfo currentColor */
        currentColor?: (string|null);

        /** GameInfo clockWise */
        clockWise?: (boolean|null);

        /** GameInfo lastPlayedPlayer */
        lastPlayedPlayer?: (string|null);

        /** GameInfo saidUnoPlayers */
        saidUnoPlayers?: (string[]|null);

        /** GameInfo lastDrawnPlayer */
        lastDrawnPlayer?: (string|null);

        /** GameInfo ludoPlayers */
        ludoPlayers?: (game.ILudoPlayer[]|null);

        /** GameInfo ludoTokens */
        ludoTokens?: (game.ILudoToken[]|null);

        /** GameInfo diceValue */
        diceValue?: (number|null);

        /** GameInfo sixAggregate */
        sixAggregate?: (number|null);

        /** GameInfo turnAggregate */
        turnAggregate?: (number|null);

        /** GameInfo firstSixState */
        firstSixState?: (game.IFirstSixState|null);

        /** GameInfo rollCount */
        rollCount?: (number|null);

        /** GameInfo moveCount */
        moveCount?: (number|null);

        /** GameInfo lastMovedPlayer */
        lastMovedPlayer?: (string|null);

        /** GameInfo monopolyBoardTheme */
        monopolyBoardTheme?: (string|null);

        /** GameInfo dicePair */
        dicePair?: (game.IDicePair|null);

        /** GameInfo doubleAggregate */
        doubleAggregate?: (number|null);

        /** GameInfo vacationPlayers */
        vacationPlayers?: (string[]|null);

        /** GameInfo auctionStatus */
        auctionStatus?: (game.IAuctionStatus|null);

        /** GameInfo totalCards */
        totalCards?: (number|null);

        /** GameInfo vacationPosition */
        vacationPosition?: (number|null);

        /** GameInfo jailPosition */
        jailPosition?: (number|null);

        /** GameInfo jailAggregate */
        jailAggregate?: (game.IjailAggregate[]|null);

        /** GameInfo jailedPlayers */
        jailedPlayers?: (string[]|null);

        /** GameInfo reconnectedPlayer */
        reconnectedPlayer?: (string|null);

        /** GameInfo didWin */
        didWin?: (boolean|null);

        /** GameInfo winnerList */
        winnerList?: (string[]|null);

        /** GameInfo showColorGrid */
        showColorGrid?: (boolean|null);

        /** GameInfo isPrivate */
        isPrivate?: (boolean|null);

        /** GameInfo isBotMode */
        isBotMode?: (boolean|null);

        /** GameInfo theme */
        theme?: (string|null);

        /** GameInfo auction */
        auction?: (boolean|null);

        /** GameInfo evenBuild */
        evenBuild?: (boolean|null);

        /** GameInfo rejectedTrades */
        rejectedTrades?: (game.Itrade[]|null);
    }

    /** Represents a GameInfo. */
    class GameInfo implements IGameInfo {

        /**
         * Constructs a new GameInfo.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.IGameInfo);

        /** GameInfo gameId. */
        public gameId: string;

        /** GameInfo host. */
        public host: string;

        /** GameInfo players. */
        public players: game.IPlayer[];

        /** GameInfo maxPlayers. */
        public maxPlayers: number;

        /** GameInfo joinedPlayer. */
        public joinedPlayer?: (game.IPlayer|null);

        /** GameInfo messageType. */
        public messageType: string;

        /** GameInfo didStart. */
        public didStart: boolean;

        /** GameInfo gameType. */
        public gameType: string;

        /** GameInfo shufflePlayers. */
        public shufflePlayers: boolean;

        /** GameInfo didEnd. */
        public didEnd: boolean;

        /** GameInfo currentRound. */
        public currentRound?: (number|null);

        /** GameInfo totalRounds. */
        public totalRounds?: (number|null);

        /** GameInfo currentPlayer. */
        public currentPlayer?: (string|null);

        /** GameInfo holidayCash. */
        public holidayCash?: (boolean|null);

        /** GameInfo mortgage. */
        public mortgage?: (boolean|null);

        /** GameInfo money. */
        public money?: (number|null);

        /** GameInfo currentStage. */
        public currentStage: string;

        /** GameInfo trades. */
        public trades: game.Itrade[];

        /** GameInfo positionStatus. */
        public positionStatus: game.IpositionStatus[];

        /** GameInfo handSize. */
        public handSize?: (number|null);

        /** GameInfo disconnectedPlayer. */
        public disconnectedPlayer: string;

        /** GameInfo remainingPlayers. */
        public remainingPlayers?: (number|null);

        /** GameInfo dice. */
        public dice?: (string|null);

        /** GameInfo unoPlayers. */
        public unoPlayers: game.IUnoPlayer[];

        /** GameInfo topCard. */
        public topCard: string;

        /** GameInfo drawPile. */
        public drawPile: string[];

        /** GameInfo skippedPlayers. */
        public skippedPlayers: string[];

        /** GameInfo plusAggregate. */
        public plusAggregate: number;

        /** GameInfo currentColor. */
        public currentColor?: (string|null);

        /** GameInfo clockWise. */
        public clockWise?: (boolean|null);

        /** GameInfo lastPlayedPlayer. */
        public lastPlayedPlayer?: (string|null);

        /** GameInfo saidUnoPlayers. */
        public saidUnoPlayers: string[];

        /** GameInfo lastDrawnPlayer. */
        public lastDrawnPlayer?: (string|null);

        /** GameInfo ludoPlayers. */
        public ludoPlayers: game.ILudoPlayer[];

        /** GameInfo ludoTokens. */
        public ludoTokens: game.ILudoToken[];

        /** GameInfo diceValue. */
        public diceValue: number;

        /** GameInfo sixAggregate. */
        public sixAggregate?: (number|null);

        /** GameInfo turnAggregate. */
        public turnAggregate?: (number|null);

        /** GameInfo firstSixState. */
        public firstSixState?: (game.IFirstSixState|null);

        /** GameInfo rollCount. */
        public rollCount?: (number|null);

        /** GameInfo moveCount. */
        public moveCount?: (number|null);

        /** GameInfo lastMovedPlayer. */
        public lastMovedPlayer: string;

        /** GameInfo monopolyBoardTheme. */
        public monopolyBoardTheme: string;

        /** GameInfo dicePair. */
        public dicePair?: (game.IDicePair|null);

        /** GameInfo doubleAggregate. */
        public doubleAggregate: number;

        /** GameInfo vacationPlayers. */
        public vacationPlayers: string[];

        /** GameInfo auctionStatus. */
        public auctionStatus?: (game.IAuctionStatus|null);

        /** GameInfo totalCards. */
        public totalCards: number;

        /** GameInfo vacationPosition. */
        public vacationPosition: number;

        /** GameInfo jailPosition. */
        public jailPosition: number;

        /** GameInfo jailAggregate. */
        public jailAggregate: game.IjailAggregate[];

        /** GameInfo jailedPlayers. */
        public jailedPlayers: string[];

        /** GameInfo reconnectedPlayer. */
        public reconnectedPlayer: string;

        /** GameInfo didWin. */
        public didWin: boolean;

        /** GameInfo winnerList. */
        public winnerList: string[];

        /** GameInfo showColorGrid. */
        public showColorGrid: boolean;

        /** GameInfo isPrivate. */
        public isPrivate: boolean;

        /** GameInfo isBotMode. */
        public isBotMode: boolean;

        /** GameInfo theme. */
        public theme: string;

        /** GameInfo auction. */
        public auction?: (boolean|null);

        /** GameInfo evenBuild. */
        public evenBuild?: (boolean|null);

        /** GameInfo rejectedTrades. */
        public rejectedTrades: game.Itrade[];

        /** GameInfo _currentRound. */
        public _currentRound?: "currentRound";

        /** GameInfo _totalRounds. */
        public _totalRounds?: "totalRounds";

        /** GameInfo _currentPlayer. */
        public _currentPlayer?: "currentPlayer";

        /** GameInfo _holidayCash. */
        public _holidayCash?: "holidayCash";

        /** GameInfo _mortgage. */
        public _mortgage?: "mortgage";

        /** GameInfo _money. */
        public _money?: "money";

        /** GameInfo _handSize. */
        public _handSize?: "handSize";

        /** GameInfo _remainingPlayers. */
        public _remainingPlayers?: "remainingPlayers";

        /** GameInfo _dice. */
        public _dice?: "dice";

        /** GameInfo _currentColor. */
        public _currentColor?: "currentColor";

        /** GameInfo _clockWise. */
        public _clockWise?: "clockWise";

        /** GameInfo _lastPlayedPlayer. */
        public _lastPlayedPlayer?: "lastPlayedPlayer";

        /** GameInfo _lastDrawnPlayer. */
        public _lastDrawnPlayer?: "lastDrawnPlayer";

        /** GameInfo _sixAggregate. */
        public _sixAggregate?: "sixAggregate";

        /** GameInfo _turnAggregate. */
        public _turnAggregate?: "turnAggregate";

        /** GameInfo _rollCount. */
        public _rollCount?: "rollCount";

        /** GameInfo _moveCount. */
        public _moveCount?: "moveCount";

        /** GameInfo _auctionStatus. */
        public _auctionStatus?: "auctionStatus";

        /** GameInfo _auction. */
        public _auction?: "auction";

        /** GameInfo _evenBuild. */
        public _evenBuild?: "evenBuild";

        /**
         * Creates a new GameInfo instance using the specified properties.
         * @param [properties] Properties to set
         * @returns GameInfo instance
         */
        public static create(properties?: game.IGameInfo): game.GameInfo;

        /**
         * Encodes the specified GameInfo message. Does not implicitly {@link game.GameInfo.verify|verify} messages.
         * @param message GameInfo message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.IGameInfo, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified GameInfo message, length delimited. Does not implicitly {@link game.GameInfo.verify|verify} messages.
         * @param message GameInfo message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.IGameInfo, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a GameInfo message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns GameInfo
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.GameInfo;

        /**
         * Decodes a GameInfo message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns GameInfo
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.GameInfo;

        /**
         * Verifies a GameInfo message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a GameInfo message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns GameInfo
         */
        public static fromObject(object: { [k: string]: any }): game.GameInfo;

        /**
         * Creates a plain object from a GameInfo message. Also converts values to other types if specified.
         * @param message GameInfo
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.GameInfo, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this GameInfo to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for GameInfo
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a buy. */
    interface Ibuy {

        /** buy playerUid */
        playerUid?: (string|null);

        /** buy position */
        position?: (number|null);

        /** buy price */
        price?: (number|null);
    }

    /** Represents a buy. */
    class buy implements Ibuy {

        /**
         * Constructs a new buy.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.Ibuy);

        /** buy playerUid. */
        public playerUid: string;

        /** buy position. */
        public position: number;

        /** buy price. */
        public price: number;

        /**
         * Creates a new buy instance using the specified properties.
         * @param [properties] Properties to set
         * @returns buy instance
         */
        public static create(properties?: game.Ibuy): game.buy;

        /**
         * Encodes the specified buy message. Does not implicitly {@link game.buy.verify|verify} messages.
         * @param message buy message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.Ibuy, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified buy message, length delimited. Does not implicitly {@link game.buy.verify|verify} messages.
         * @param message buy message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.Ibuy, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a buy message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns buy
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.buy;

        /**
         * Decodes a buy message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns buy
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.buy;

        /**
         * Verifies a buy message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a buy message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns buy
         */
        public static fromObject(object: { [k: string]: any }): game.buy;

        /**
         * Creates a plain object from a buy message. Also converts values to other types if specified.
         * @param message buy
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.buy, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this buy to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for buy
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a specialCardResponse. */
    interface IspecialCardResponse {

        /** specialCardResponse cardId */
        cardId?: (string|null);

        /** specialCardResponse title */
        title?: (string|null);

        /** specialCardResponse position */
        position?: (number|null);
    }

    /** Represents a specialCardResponse. */
    class specialCardResponse implements IspecialCardResponse {

        /**
         * Constructs a new specialCardResponse.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.IspecialCardResponse);

        /** specialCardResponse cardId. */
        public cardId: string;

        /** specialCardResponse title. */
        public title: string;

        /** specialCardResponse position. */
        public position: number;

        /**
         * Creates a new specialCardResponse instance using the specified properties.
         * @param [properties] Properties to set
         * @returns specialCardResponse instance
         */
        public static create(properties?: game.IspecialCardResponse): game.specialCardResponse;

        /**
         * Encodes the specified specialCardResponse message. Does not implicitly {@link game.specialCardResponse.verify|verify} messages.
         * @param message specialCardResponse message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.IspecialCardResponse, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified specialCardResponse message, length delimited. Does not implicitly {@link game.specialCardResponse.verify|verify} messages.
         * @param message specialCardResponse message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.IspecialCardResponse, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a specialCardResponse message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns specialCardResponse
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.specialCardResponse;

        /**
         * Decodes a specialCardResponse message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns specialCardResponse
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.specialCardResponse;

        /**
         * Verifies a specialCardResponse message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a specialCardResponse message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns specialCardResponse
         */
        public static fromObject(object: { [k: string]: any }): game.specialCardResponse;

        /**
         * Creates a plain object from a specialCardResponse message. Also converts values to other types if specified.
         * @param message specialCardResponse
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.specialCardResponse, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this specialCardResponse to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for specialCardResponse
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a moneyChange. */
    interface ImoneyChange {

        /** moneyChange playerUid */
        playerUid?: (string|null);

        /** moneyChange money */
        money?: (number|null);
    }

    /** Represents a moneyChange. */
    class moneyChange implements ImoneyChange {

        /**
         * Constructs a new moneyChange.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.ImoneyChange);

        /** moneyChange playerUid. */
        public playerUid: string;

        /** moneyChange money. */
        public money: number;

        /**
         * Creates a new moneyChange instance using the specified properties.
         * @param [properties] Properties to set
         * @returns moneyChange instance
         */
        public static create(properties?: game.ImoneyChange): game.moneyChange;

        /**
         * Encodes the specified moneyChange message. Does not implicitly {@link game.moneyChange.verify|verify} messages.
         * @param message moneyChange message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.ImoneyChange, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified moneyChange message, length delimited. Does not implicitly {@link game.moneyChange.verify|verify} messages.
         * @param message moneyChange message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.ImoneyChange, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a moneyChange message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns moneyChange
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.moneyChange;

        /**
         * Decodes a moneyChange message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns moneyChange
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.moneyChange;

        /**
         * Verifies a moneyChange message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a moneyChange message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns moneyChange
         */
        public static fromObject(object: { [k: string]: any }): game.moneyChange;

        /**
         * Creates a plain object from a moneyChange message. Also converts values to other types if specified.
         * @param message moneyChange
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.moneyChange, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this moneyChange to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for moneyChange
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a rentDeduction. */
    interface IrentDeduction {

        /** rentDeduction ownerUid */
        ownerUid?: (string|null);

        /** rentDeduction playerUid */
        playerUid?: (string|null);

        /** rentDeduction rentDeduction */
        rentDeduction?: (number|null);
    }

    /** Represents a rentDeduction. */
    class rentDeduction implements IrentDeduction {

        /**
         * Constructs a new rentDeduction.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.IrentDeduction);

        /** rentDeduction ownerUid. */
        public ownerUid: string;

        /** rentDeduction playerUid. */
        public playerUid: string;

        /** rentDeduction rentDeduction. */
        public rentDeduction: number;

        /**
         * Creates a new rentDeduction instance using the specified properties.
         * @param [properties] Properties to set
         * @returns rentDeduction instance
         */
        public static create(properties?: game.IrentDeduction): game.rentDeduction;

        /**
         * Encodes the specified rentDeduction message. Does not implicitly {@link game.rentDeduction.verify|verify} messages.
         * @param message rentDeduction message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.IrentDeduction, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified rentDeduction message, length delimited. Does not implicitly {@link game.rentDeduction.verify|verify} messages.
         * @param message rentDeduction message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.IrentDeduction, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a rentDeduction message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns rentDeduction
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.rentDeduction;

        /**
         * Decodes a rentDeduction message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns rentDeduction
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.rentDeduction;

        /**
         * Verifies a rentDeduction message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a rentDeduction message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns rentDeduction
         */
        public static fromObject(object: { [k: string]: any }): game.rentDeduction;

        /**
         * Creates a plain object from a rentDeduction message. Also converts values to other types if specified.
         * @param message rentDeduction
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.rentDeduction, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this rentDeduction to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for rentDeduction
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a bankruptcy. */
    interface Ibankruptcy {

        /** bankruptcy playerUid */
        playerUid?: (string|null);

        /** bankruptcy isBankrupt */
        isBankrupt?: (boolean|null);

        /** bankruptcy winner */
        winner?: (string|null);
    }

    /** Represents a bankruptcy. */
    class bankruptcy implements Ibankruptcy {

        /**
         * Constructs a new bankruptcy.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.Ibankruptcy);

        /** bankruptcy playerUid. */
        public playerUid: string;

        /** bankruptcy isBankrupt. */
        public isBankrupt: boolean;

        /** bankruptcy winner. */
        public winner: string;

        /**
         * Creates a new bankruptcy instance using the specified properties.
         * @param [properties] Properties to set
         * @returns bankruptcy instance
         */
        public static create(properties?: game.Ibankruptcy): game.bankruptcy;

        /**
         * Encodes the specified bankruptcy message. Does not implicitly {@link game.bankruptcy.verify|verify} messages.
         * @param message bankruptcy message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.Ibankruptcy, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified bankruptcy message, length delimited. Does not implicitly {@link game.bankruptcy.verify|verify} messages.
         * @param message bankruptcy message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.Ibankruptcy, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a bankruptcy message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns bankruptcy
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.bankruptcy;

        /**
         * Decodes a bankruptcy message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns bankruptcy
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.bankruptcy;

        /**
         * Verifies a bankruptcy message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a bankruptcy message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns bankruptcy
         */
        public static fromObject(object: { [k: string]: any }): game.bankruptcy;

        /**
         * Creates a plain object from a bankruptcy message. Also converts values to other types if specified.
         * @param message bankruptcy
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.bankruptcy, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this bankruptcy to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for bankruptcy
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a positionUpdate. */
    interface IpositionUpdate {

        /** positionUpdate playerUid */
        playerUid?: (string|null);

        /** positionUpdate position */
        position?: (number|null);

        /** positionUpdate rentDeduction */
        rentDeduction?: (game.IrentDeduction|null);

        /** positionUpdate jailTriggered */
        jailTriggered?: (boolean|null);

        /** positionUpdate jailAggregate */
        jailAggregate?: (game.IjailAggregate|null);

        /** positionUpdate moneyChange */
        moneyChange?: (game.ImoneyChange|null);

        /** positionUpdate doubleTriggered */
        doubleTriggered?: (boolean|null);
    }

    /** Represents a positionUpdate. */
    class positionUpdate implements IpositionUpdate {

        /**
         * Constructs a new positionUpdate.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.IpositionUpdate);

        /** positionUpdate playerUid. */
        public playerUid: string;

        /** positionUpdate position. */
        public position: number;

        /** positionUpdate rentDeduction. */
        public rentDeduction?: (game.IrentDeduction|null);

        /** positionUpdate jailTriggered. */
        public jailTriggered: boolean;

        /** positionUpdate jailAggregate. */
        public jailAggregate?: (game.IjailAggregate|null);

        /** positionUpdate moneyChange. */
        public moneyChange?: (game.ImoneyChange|null);

        /** positionUpdate doubleTriggered. */
        public doubleTriggered: boolean;

        /**
         * Creates a new positionUpdate instance using the specified properties.
         * @param [properties] Properties to set
         * @returns positionUpdate instance
         */
        public static create(properties?: game.IpositionUpdate): game.positionUpdate;

        /**
         * Encodes the specified positionUpdate message. Does not implicitly {@link game.positionUpdate.verify|verify} messages.
         * @param message positionUpdate message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.IpositionUpdate, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified positionUpdate message, length delimited. Does not implicitly {@link game.positionUpdate.verify|verify} messages.
         * @param message positionUpdate message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.IpositionUpdate, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a positionUpdate message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns positionUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.positionUpdate;

        /**
         * Decodes a positionUpdate message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns positionUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.positionUpdate;

        /**
         * Verifies a positionUpdate message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a positionUpdate message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns positionUpdate
         */
        public static fromObject(object: { [k: string]: any }): game.positionUpdate;

        /**
         * Creates a plain object from a positionUpdate message. Also converts values to other types if specified.
         * @param message positionUpdate
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.positionUpdate, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this positionUpdate to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for positionUpdate
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of an auction. */
    interface Iauction {

        /** auction playerUid */
        playerUid?: (string|null);

        /** auction bid */
        bid?: (number|null);

        /** auction bidPosition */
        bidPosition?: (number|null);

        /** auction winnerId */
        winnerId?: (string|null);
    }

    /** Represents an auction. */
    class auction implements Iauction {

        /**
         * Constructs a new auction.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.Iauction);

        /** auction playerUid. */
        public playerUid: string;

        /** auction bid. */
        public bid: number;

        /** auction bidPosition. */
        public bidPosition: number;

        /** auction winnerId. */
        public winnerId: string;

        /**
         * Creates a new auction instance using the specified properties.
         * @param [properties] Properties to set
         * @returns auction instance
         */
        public static create(properties?: game.Iauction): game.auction;

        /**
         * Encodes the specified auction message. Does not implicitly {@link game.auction.verify|verify} messages.
         * @param message auction message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.Iauction, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified auction message, length delimited. Does not implicitly {@link game.auction.verify|verify} messages.
         * @param message auction message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.Iauction, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes an auction message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns auction
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.auction;

        /**
         * Decodes an auction message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns auction
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.auction;

        /**
         * Verifies an auction message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates an auction message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns auction
         */
        public static fromObject(object: { [k: string]: any }): game.auction;

        /**
         * Creates a plain object from an auction message. Also converts values to other types if specified.
         * @param message auction
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.auction, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this auction to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for auction
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a multiLevelUpdate. */
    interface ImultiLevelUpdate {

        /** multiLevelUpdate levelUpdates */
        levelUpdates?: (game.Ilevel[]|null);

        /** multiLevelUpdate moneyChange */
        moneyChange?: (game.ImoneyChange|null);
    }

    /** Represents a multiLevelUpdate. */
    class multiLevelUpdate implements ImultiLevelUpdate {

        /**
         * Constructs a new multiLevelUpdate.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.ImultiLevelUpdate);

        /** multiLevelUpdate levelUpdates. */
        public levelUpdates: game.Ilevel[];

        /** multiLevelUpdate moneyChange. */
        public moneyChange?: (game.ImoneyChange|null);

        /**
         * Creates a new multiLevelUpdate instance using the specified properties.
         * @param [properties] Properties to set
         * @returns multiLevelUpdate instance
         */
        public static create(properties?: game.ImultiLevelUpdate): game.multiLevelUpdate;

        /**
         * Encodes the specified multiLevelUpdate message. Does not implicitly {@link game.multiLevelUpdate.verify|verify} messages.
         * @param message multiLevelUpdate message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.ImultiLevelUpdate, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified multiLevelUpdate message, length delimited. Does not implicitly {@link game.multiLevelUpdate.verify|verify} messages.
         * @param message multiLevelUpdate message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.ImultiLevelUpdate, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a multiLevelUpdate message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns multiLevelUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.multiLevelUpdate;

        /**
         * Decodes a multiLevelUpdate message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns multiLevelUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.multiLevelUpdate;

        /**
         * Verifies a multiLevelUpdate message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a multiLevelUpdate message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns multiLevelUpdate
         */
        public static fromObject(object: { [k: string]: any }): game.multiLevelUpdate;

        /**
         * Creates a plain object from a multiLevelUpdate message. Also converts values to other types if specified.
         * @param message multiLevelUpdate
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.multiLevelUpdate, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this multiLevelUpdate to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for multiLevelUpdate
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a Monopoly. */
    interface IMonopoly {

        /** Monopoly boardType */
        boardType?: (string|null);

        /** Monopoly players */
        players?: (game.IPlayer[]|null);

        /** Monopoly currentPlayer */
        currentPlayer?: (string|null);

        /** Monopoly actionType */
        actionType?: (string|null);

        /** Monopoly buy */
        buy?: (game.Ibuy|null);

        /** Monopoly positionUpdate */
        positionUpdate?: (game.IpositionUpdate|null);

        /** Monopoly trade */
        trade?: (game.Itrade|null);

        /** Monopoly moneyUpdate */
        moneyUpdate?: (game.ImoneyUpdate|null);

        /** Monopoly cardUpdate */
        cardUpdate?: (game.ICardUpdate|null);

        /** Monopoly dicePair */
        dicePair?: (game.IDicePair|null);

        /** Monopoly currentStage */
        currentStage?: (string|null);

        /** Monopoly level */
        level?: (game.Ilevel|null);

        /** Monopoly auction */
        auction?: (game.Iauction|null);

        /** Monopoly specialCardResponse */
        specialCardResponse?: (game.IspecialCardResponse|null);

        /** Monopoly bankruptcy */
        bankruptcy?: (game.Ibankruptcy|null);

        /** Monopoly winner */
        winner?: (string|null);

        /** Monopoly doubleAggegateUpdate */
        doubleAggegateUpdate?: (number|null);

        /** Monopoly multiPlayerMoneyUpdate */
        multiPlayerMoneyUpdate?: (game.ImultiPlayerMoneyUpdate|null);

        /** Monopoly multiLevelUpdate */
        multiLevelUpdate?: (game.ImultiLevelUpdate|null);

        /** Monopoly vacationCash */
        vacationCash?: (number|null);
    }

    /** Represents a Monopoly. */
    class Monopoly implements IMonopoly {

        /**
         * Constructs a new Monopoly.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.IMonopoly);

        /** Monopoly boardType. */
        public boardType: string;

        /** Monopoly players. */
        public players: game.IPlayer[];

        /** Monopoly currentPlayer. */
        public currentPlayer: string;

        /** Monopoly actionType. */
        public actionType: string;

        /** Monopoly buy. */
        public buy?: (game.Ibuy|null);

        /** Monopoly positionUpdate. */
        public positionUpdate?: (game.IpositionUpdate|null);

        /** Monopoly trade. */
        public trade?: (game.Itrade|null);

        /** Monopoly moneyUpdate. */
        public moneyUpdate?: (game.ImoneyUpdate|null);

        /** Monopoly cardUpdate. */
        public cardUpdate?: (game.ICardUpdate|null);

        /** Monopoly dicePair. */
        public dicePair?: (game.IDicePair|null);

        /** Monopoly currentStage. */
        public currentStage: string;

        /** Monopoly level. */
        public level?: (game.Ilevel|null);

        /** Monopoly auction. */
        public auction?: (game.Iauction|null);

        /** Monopoly specialCardResponse. */
        public specialCardResponse?: (game.IspecialCardResponse|null);

        /** Monopoly bankruptcy. */
        public bankruptcy?: (game.Ibankruptcy|null);

        /** Monopoly winner. */
        public winner: string;

        /** Monopoly doubleAggegateUpdate. */
        public doubleAggegateUpdate: number;

        /** Monopoly multiPlayerMoneyUpdate. */
        public multiPlayerMoneyUpdate?: (game.ImultiPlayerMoneyUpdate|null);

        /** Monopoly multiLevelUpdate. */
        public multiLevelUpdate?: (game.ImultiLevelUpdate|null);

        /** Monopoly vacationCash. */
        public vacationCash?: (number|null);

        /** Monopoly _vacationCash. */
        public _vacationCash?: "vacationCash";

        /**
         * Creates a new Monopoly instance using the specified properties.
         * @param [properties] Properties to set
         * @returns Monopoly instance
         */
        public static create(properties?: game.IMonopoly): game.Monopoly;

        /**
         * Encodes the specified Monopoly message. Does not implicitly {@link game.Monopoly.verify|verify} messages.
         * @param message Monopoly message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.IMonopoly, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified Monopoly message, length delimited. Does not implicitly {@link game.Monopoly.verify|verify} messages.
         * @param message Monopoly message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.IMonopoly, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a Monopoly message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns Monopoly
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.Monopoly;

        /**
         * Decodes a Monopoly message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns Monopoly
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.Monopoly;

        /**
         * Verifies a Monopoly message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a Monopoly message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns Monopoly
         */
        public static fromObject(object: { [k: string]: any }): game.Monopoly;

        /**
         * Creates a plain object from a Monopoly message. Also converts values to other types if specified.
         * @param message Monopoly
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.Monopoly, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this Monopoly to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for Monopoly
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a Customization. */
    interface ICustomization {

        /** Customization token */
        token?: (string|null);

        /** Customization dice */
        dice?: (string|null);

        /** Customization deck */
        deck?: (string|null);

        /** Customization theme */
        theme?: (string|null);

        /** Customization color */
        color?: (string|null);

        /** Customization customizationType */
        customizationType?: (string|null);

        /** Customization userId */
        userId?: (string|null);
    }

    /** Represents a Customization. */
    class Customization implements ICustomization {

        /**
         * Constructs a new Customization.
         * @param [properties] Properties to set
         */
        constructor(properties?: game.ICustomization);

        /** Customization token. */
        public token: string;

        /** Customization dice. */
        public dice: string;

        /** Customization deck. */
        public deck: string;

        /** Customization theme. */
        public theme: string;

        /** Customization color. */
        public color: string;

        /** Customization customizationType. */
        public customizationType: string;

        /** Customization userId. */
        public userId: string;

        /**
         * Creates a new Customization instance using the specified properties.
         * @param [properties] Properties to set
         * @returns Customization instance
         */
        public static create(properties?: game.ICustomization): game.Customization;

        /**
         * Encodes the specified Customization message. Does not implicitly {@link game.Customization.verify|verify} messages.
         * @param message Customization message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: game.ICustomization, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified Customization message, length delimited. Does not implicitly {@link game.Customization.verify|verify} messages.
         * @param message Customization message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: game.ICustomization, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a Customization message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns Customization
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): game.Customization;

        /**
         * Decodes a Customization message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns Customization
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): game.Customization;

        /**
         * Verifies a Customization message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a Customization message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns Customization
         */
        public static fromObject(object: { [k: string]: any }): game.Customization;

        /**
         * Creates a plain object from a Customization message. Also converts values to other types if specified.
         * @param message Customization
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: game.Customization, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this Customization to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for Customization
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }
}

/** Namespace message. */
export namespace message {

    /** Properties of an Error. */
    interface IError {

        /** Error message */
        message?: (string|null);

        /** Error title */
        title?: (string|null);

        /** Error code */
        code?: (number|null);
    }

    /** Represents an Error. */
    class Error implements IError {

        /**
         * Constructs a new Error.
         * @param [properties] Properties to set
         */
        constructor(properties?: message.IError);

        /** Error message. */
        public message: string;

        /** Error title. */
        public title: string;

        /** Error code. */
        public code?: (number|null);

        /** Error _code. */
        public _code?: "code";

        /**
         * Creates a new Error instance using the specified properties.
         * @param [properties] Properties to set
         * @returns Error instance
         */
        public static create(properties?: message.IError): message.Error;

        /**
         * Encodes the specified Error message. Does not implicitly {@link message.Error.verify|verify} messages.
         * @param message Error message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: message.IError, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified Error message, length delimited. Does not implicitly {@link message.Error.verify|verify} messages.
         * @param message Error message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: message.IError, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes an Error message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns Error
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): message.Error;

        /**
         * Decodes an Error message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns Error
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): message.Error;

        /**
         * Verifies an Error message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates an Error message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns Error
         */
        public static fromObject(object: { [k: string]: any }): message.Error;

        /**
         * Creates a plain object from an Error message. Also converts values to other types if specified.
         * @param message Error
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: message.Error, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this Error to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for Error
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a VoteUpdate. */
    interface IVoteUpdate {

        /** VoteUpdate kicked */
        kicked?: (string|null);

        /** VoteUpdate votes */
        votes?: (number|null);

        /** VoteUpdate voter */
        voter?: (string|null);
    }

    /** Represents a VoteUpdate. */
    class VoteUpdate implements IVoteUpdate {

        /**
         * Constructs a new VoteUpdate.
         * @param [properties] Properties to set
         */
        constructor(properties?: message.IVoteUpdate);

        /** VoteUpdate kicked. */
        public kicked: string;

        /** VoteUpdate votes. */
        public votes: number;

        /** VoteUpdate voter. */
        public voter: string;

        /**
         * Creates a new VoteUpdate instance using the specified properties.
         * @param [properties] Properties to set
         * @returns VoteUpdate instance
         */
        public static create(properties?: message.IVoteUpdate): message.VoteUpdate;

        /**
         * Encodes the specified VoteUpdate message. Does not implicitly {@link message.VoteUpdate.verify|verify} messages.
         * @param message VoteUpdate message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: message.IVoteUpdate, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified VoteUpdate message, length delimited. Does not implicitly {@link message.VoteUpdate.verify|verify} messages.
         * @param message VoteUpdate message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: message.IVoteUpdate, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a VoteUpdate message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns VoteUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): message.VoteUpdate;

        /**
         * Decodes a VoteUpdate message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns VoteUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): message.VoteUpdate;

        /**
         * Verifies a VoteUpdate message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a VoteUpdate message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns VoteUpdate
         */
        public static fromObject(object: { [k: string]: any }): message.VoteUpdate;

        /**
         * Creates a plain object from a VoteUpdate message. Also converts values to other types if specified.
         * @param message VoteUpdate
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: message.VoteUpdate, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this VoteUpdate to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for VoteUpdate
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a Kick. */
    interface IKick {

        /** Kick kicked */
        kicked?: (string|null);

        /** Kick votes */
        votes?: (message.IVoteUpdate|null);
    }

    /** Represents a Kick. */
    class Kick implements IKick {

        /**
         * Constructs a new Kick.
         * @param [properties] Properties to set
         */
        constructor(properties?: message.IKick);

        /** Kick kicked. */
        public kicked: string;

        /** Kick votes. */
        public votes?: (message.IVoteUpdate|null);

        /**
         * Creates a new Kick instance using the specified properties.
         * @param [properties] Properties to set
         * @returns Kick instance
         */
        public static create(properties?: message.IKick): message.Kick;

        /**
         * Encodes the specified Kick message. Does not implicitly {@link message.Kick.verify|verify} messages.
         * @param message Kick message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: message.IKick, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified Kick message, length delimited. Does not implicitly {@link message.Kick.verify|verify} messages.
         * @param message Kick message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: message.IKick, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a Kick message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns Kick
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): message.Kick;

        /**
         * Decodes a Kick message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns Kick
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): message.Kick;

        /**
         * Verifies a Kick message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a Kick message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns Kick
         */
        public static fromObject(object: { [k: string]: any }): message.Kick;

        /**
         * Creates a plain object from a Kick message. Also converts values to other types if specified.
         * @param message Kick
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: message.Kick, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this Kick to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for Kick
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }

    /** Properties of a Message. */
    interface IMessage {

        /** Message chat */
        chat?: (chat.IChat|null);

        /** Message gameInfo */
        gameInfo?: (game.IGameInfo|null);

        /** Message kick */
        kick?: (message.IKick|null);

        /** Message error */
        error?: (message.IError|null);

        /** Message monopoly */
        monopoly?: (game.IMonopoly|null);

        /** Message uno */
        uno?: (game.IUno|null);

        /** Message ludo */
        ludo?: (game.ILudo|null);

        /** Message customization */
        customization?: (game.ICustomization|null);
    }

    /** Represents a Message. */
    class Message implements IMessage {

        /**
         * Constructs a new Message.
         * @param [properties] Properties to set
         */
        constructor(properties?: message.IMessage);

        /** Message chat. */
        public chat?: (chat.IChat|null);

        /** Message gameInfo. */
        public gameInfo?: (game.IGameInfo|null);

        /** Message kick. */
        public kick?: (message.IKick|null);

        /** Message error. */
        public error?: (message.IError|null);

        /** Message monopoly. */
        public monopoly?: (game.IMonopoly|null);

        /** Message uno. */
        public uno?: (game.IUno|null);

        /** Message ludo. */
        public ludo?: (game.ILudo|null);

        /** Message customization. */
        public customization?: (game.ICustomization|null);

        /** Message payload. */
        public payload?: ("chat"|"gameInfo"|"kick"|"error"|"monopoly"|"uno"|"ludo"|"customization");

        /**
         * Creates a new Message instance using the specified properties.
         * @param [properties] Properties to set
         * @returns Message instance
         */
        public static create(properties?: message.IMessage): message.Message;

        /**
         * Encodes the specified Message message. Does not implicitly {@link message.Message.verify|verify} messages.
         * @param message Message message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: message.IMessage, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified Message message, length delimited. Does not implicitly {@link message.Message.verify|verify} messages.
         * @param message Message message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: message.IMessage, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a Message message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns Message
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): message.Message;

        /**
         * Decodes a Message message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns Message
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): message.Message;

        /**
         * Verifies a Message message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a Message message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns Message
         */
        public static fromObject(object: { [k: string]: any }): message.Message;

        /**
         * Creates a plain object from a Message message. Also converts values to other types if specified.
         * @param message Message
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: message.Message, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this Message to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for Message
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }
}

/** Namespace user. */
export namespace user {

    /** Properties of a User. */
    interface IUser {

        /** User uid */
        uid?: (string|null);

        /** User name */
        name?: (string|null);
    }

    /** Represents a User. */
    class User implements IUser {

        /**
         * Constructs a new User.
         * @param [properties] Properties to set
         */
        constructor(properties?: user.IUser);

        /** User uid. */
        public uid: string;

        /** User name. */
        public name: string;

        /**
         * Creates a new User instance using the specified properties.
         * @param [properties] Properties to set
         * @returns User instance
         */
        public static create(properties?: user.IUser): user.User;

        /**
         * Encodes the specified User message. Does not implicitly {@link user.User.verify|verify} messages.
         * @param message User message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encode(message: user.IUser, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Encodes the specified User message, length delimited. Does not implicitly {@link user.User.verify|verify} messages.
         * @param message User message or plain object to encode
         * @param [writer] Writer to encode to
         * @returns Writer
         */
        public static encodeDelimited(message: user.IUser, writer?: $protobuf.Writer): $protobuf.Writer;

        /**
         * Decodes a User message from the specified reader or buffer.
         * @param reader Reader or buffer to decode from
         * @param [length] Message length if known beforehand
         * @returns User
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decode(reader: ($protobuf.Reader|Uint8Array), length?: number): user.User;

        /**
         * Decodes a User message from the specified reader or buffer, length delimited.
         * @param reader Reader or buffer to decode from
         * @returns User
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        public static decodeDelimited(reader: ($protobuf.Reader|Uint8Array)): user.User;

        /**
         * Verifies a User message.
         * @param message Plain object to verify
         * @returns `null` if valid, otherwise the reason why it is not
         */
        public static verify(message: { [k: string]: any }): (string|null);

        /**
         * Creates a User message from a plain object. Also converts values to their respective internal types.
         * @param object Plain object
         * @returns User
         */
        public static fromObject(object: { [k: string]: any }): user.User;

        /**
         * Creates a plain object from a User message. Also converts values to other types if specified.
         * @param message User
         * @param [options] Conversion options
         * @returns Plain object
         */
        public static toObject(message: user.User, options?: $protobuf.IConversionOptions): { [k: string]: any };

        /**
         * Converts this User to JSON.
         * @returns JSON object
         */
        public toJSON(): { [k: string]: any };

        /**
         * Gets the default type url for User
         * @param [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns The default type url
         */
        public static getTypeUrl(typeUrlPrefix?: string): string;
    }
}
