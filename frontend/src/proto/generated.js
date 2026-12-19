/*eslint-disable block-scoped-var, id-length, no-control-regex, no-magic-numbers, no-prototype-builtins, no-redeclare, no-shadow, no-var, sort-vars*/
import * as $protobuf from "protobufjs/minimal";

// Common aliases
const $Reader = $protobuf.Reader, $Writer = $protobuf.Writer, $util = $protobuf.util;

// Exported root namespace
const $root = $protobuf.roots["default"] || ($protobuf.roots["default"] = {});

export const chat = $root.chat = (() => {

    /**
     * Namespace chat.
     * @exports chat
     * @namespace
     */
    const chat = {};

    chat.Chat = (function() {

        /**
         * Properties of a Chat.
         * @memberof chat
         * @interface IChat
         * @property {string|null} [name] Chat name
         * @property {string|null} [message] Chat message
         * @property {string|null} [uid] Chat uid
         */

        /**
         * Constructs a new Chat.
         * @memberof chat
         * @classdesc Represents a Chat.
         * @implements IChat
         * @constructor
         * @param {chat.IChat=} [properties] Properties to set
         */
        function Chat(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * Chat name.
         * @member {string} name
         * @memberof chat.Chat
         * @instance
         */
        Chat.prototype.name = "";

        /**
         * Chat message.
         * @member {string} message
         * @memberof chat.Chat
         * @instance
         */
        Chat.prototype.message = "";

        /**
         * Chat uid.
         * @member {string} uid
         * @memberof chat.Chat
         * @instance
         */
        Chat.prototype.uid = "";

        /**
         * Creates a new Chat instance using the specified properties.
         * @function create
         * @memberof chat.Chat
         * @static
         * @param {chat.IChat=} [properties] Properties to set
         * @returns {chat.Chat} Chat instance
         */
        Chat.create = function create(properties) {
            return new Chat(properties);
        };

        /**
         * Encodes the specified Chat message. Does not implicitly {@link chat.Chat.verify|verify} messages.
         * @function encode
         * @memberof chat.Chat
         * @static
         * @param {chat.IChat} message Chat message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Chat.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.name != null && Object.hasOwnProperty.call(message, "name"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.name);
            if (message.message != null && Object.hasOwnProperty.call(message, "message"))
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.message);
            if (message.uid != null && Object.hasOwnProperty.call(message, "uid"))
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.uid);
            return writer;
        };

        /**
         * Encodes the specified Chat message, length delimited. Does not implicitly {@link chat.Chat.verify|verify} messages.
         * @function encodeDelimited
         * @memberof chat.Chat
         * @static
         * @param {chat.IChat} message Chat message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Chat.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a Chat message from the specified reader or buffer.
         * @function decode
         * @memberof chat.Chat
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {chat.Chat} Chat
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Chat.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.chat.Chat();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.name = reader.string();
                        break;
                    }
                case 2: {
                        message.message = reader.string();
                        break;
                    }
                case 3: {
                        message.uid = reader.string();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a Chat message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof chat.Chat
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {chat.Chat} Chat
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Chat.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a Chat message.
         * @function verify
         * @memberof chat.Chat
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        Chat.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.name != null && message.hasOwnProperty("name"))
                if (!$util.isString(message.name))
                    return "name: string expected";
            if (message.message != null && message.hasOwnProperty("message"))
                if (!$util.isString(message.message))
                    return "message: string expected";
            if (message.uid != null && message.hasOwnProperty("uid"))
                if (!$util.isString(message.uid))
                    return "uid: string expected";
            return null;
        };

        /**
         * Creates a Chat message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof chat.Chat
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {chat.Chat} Chat
         */
        Chat.fromObject = function fromObject(object) {
            if (object instanceof $root.chat.Chat)
                return object;
            let message = new $root.chat.Chat();
            if (object.name != null)
                message.name = String(object.name);
            if (object.message != null)
                message.message = String(object.message);
            if (object.uid != null)
                message.uid = String(object.uid);
            return message;
        };

        /**
         * Creates a plain object from a Chat message. Also converts values to other types if specified.
         * @function toObject
         * @memberof chat.Chat
         * @static
         * @param {chat.Chat} message Chat
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        Chat.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.name = "";
                object.message = "";
                object.uid = "";
            }
            if (message.name != null && message.hasOwnProperty("name"))
                object.name = message.name;
            if (message.message != null && message.hasOwnProperty("message"))
                object.message = message.message;
            if (message.uid != null && message.hasOwnProperty("uid"))
                object.uid = message.uid;
            return object;
        };

        /**
         * Converts this Chat to JSON.
         * @function toJSON
         * @memberof chat.Chat
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        Chat.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for Chat
         * @function getTypeUrl
         * @memberof chat.Chat
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        Chat.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/chat.Chat";
        };

        return Chat;
    })();

    return chat;
})();

export const game = $root.game = (() => {

    /**
     * Namespace game.
     * @exports game
     * @namespace
     */
    const game = {};

    game.Win = (function() {

        /**
         * Properties of a Win.
         * @memberof game
         * @interface IWin
         * @property {string|null} [playerUid] Win playerUid
         * @property {Array.<string>|null} [winnerList] Win winnerList
         */

        /**
         * Constructs a new Win.
         * @memberof game
         * @classdesc Represents a Win.
         * @implements IWin
         * @constructor
         * @param {game.IWin=} [properties] Properties to set
         */
        function Win(properties) {
            this.winnerList = [];
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * Win playerUid.
         * @member {string} playerUid
         * @memberof game.Win
         * @instance
         */
        Win.prototype.playerUid = "";

        /**
         * Win winnerList.
         * @member {Array.<string>} winnerList
         * @memberof game.Win
         * @instance
         */
        Win.prototype.winnerList = $util.emptyArray;

        /**
         * Creates a new Win instance using the specified properties.
         * @function create
         * @memberof game.Win
         * @static
         * @param {game.IWin=} [properties] Properties to set
         * @returns {game.Win} Win instance
         */
        Win.create = function create(properties) {
            return new Win(properties);
        };

        /**
         * Encodes the specified Win message. Does not implicitly {@link game.Win.verify|verify} messages.
         * @function encode
         * @memberof game.Win
         * @static
         * @param {game.IWin} message Win message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Win.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.playerUid != null && Object.hasOwnProperty.call(message, "playerUid"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.playerUid);
            if (message.winnerList != null && message.winnerList.length)
                for (let i = 0; i < message.winnerList.length; ++i)
                    writer.uint32(/* id 2, wireType 2 =*/18).string(message.winnerList[i]);
            return writer;
        };

        /**
         * Encodes the specified Win message, length delimited. Does not implicitly {@link game.Win.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.Win
         * @static
         * @param {game.IWin} message Win message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Win.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a Win message from the specified reader or buffer.
         * @function decode
         * @memberof game.Win
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.Win} Win
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Win.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.Win();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.playerUid = reader.string();
                        break;
                    }
                case 2: {
                        if (!(message.winnerList && message.winnerList.length))
                            message.winnerList = [];
                        message.winnerList.push(reader.string());
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a Win message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.Win
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.Win} Win
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Win.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a Win message.
         * @function verify
         * @memberof game.Win
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        Win.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.playerUid != null && message.hasOwnProperty("playerUid"))
                if (!$util.isString(message.playerUid))
                    return "playerUid: string expected";
            if (message.winnerList != null && message.hasOwnProperty("winnerList")) {
                if (!Array.isArray(message.winnerList))
                    return "winnerList: array expected";
                for (let i = 0; i < message.winnerList.length; ++i)
                    if (!$util.isString(message.winnerList[i]))
                        return "winnerList: string[] expected";
            }
            return null;
        };

        /**
         * Creates a Win message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.Win
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.Win} Win
         */
        Win.fromObject = function fromObject(object) {
            if (object instanceof $root.game.Win)
                return object;
            let message = new $root.game.Win();
            if (object.playerUid != null)
                message.playerUid = String(object.playerUid);
            if (object.winnerList) {
                if (!Array.isArray(object.winnerList))
                    throw TypeError(".game.Win.winnerList: array expected");
                message.winnerList = [];
                for (let i = 0; i < object.winnerList.length; ++i)
                    message.winnerList[i] = String(object.winnerList[i]);
            }
            return message;
        };

        /**
         * Creates a plain object from a Win message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.Win
         * @static
         * @param {game.Win} message Win
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        Win.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.arrays || options.defaults)
                object.winnerList = [];
            if (options.defaults)
                object.playerUid = "";
            if (message.playerUid != null && message.hasOwnProperty("playerUid"))
                object.playerUid = message.playerUid;
            if (message.winnerList && message.winnerList.length) {
                object.winnerList = [];
                for (let j = 0; j < message.winnerList.length; ++j)
                    object.winnerList[j] = message.winnerList[j];
            }
            return object;
        };

        /**
         * Converts this Win to JSON.
         * @function toJSON
         * @memberof game.Win
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        Win.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for Win
         * @function getTypeUrl
         * @memberof game.Win
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        Win.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.Win";
        };

        return Win;
    })();

    game.Player = (function() {

        /**
         * Properties of a Player.
         * @memberof game
         * @interface IPlayer
         * @property {string|null} [name] Player name
         * @property {string|null} [uid] Player uid
         * @property {string|null} [image] Player image
         * @property {string|null} [color] Player color
         * @property {number|null} [score] Player score
         * @property {number|null} [round] Player round
         * @property {number|null} [money] Player money
         * @property {Array.<number>|null} [owns] Player owns
         * @property {number|null} [position] Player position
         * @property {boolean|null} [isOnline] Player isOnline
         * @property {boolean|null} [isBankrupt] Player isBankrupt
         * @property {Array.<string>|null} [votedPlayers] Player votedPlayers
         * @property {boolean|null} [isKicked] Player isKicked
         * @property {boolean|null} [isBot] Player isBot
         * @property {string|null} [token] Player token
         * @property {string|null} [dice] Player dice
         * @property {string|null} [deck] Player deck
         */

        /**
         * Constructs a new Player.
         * @memberof game
         * @classdesc Represents a Player.
         * @implements IPlayer
         * @constructor
         * @param {game.IPlayer=} [properties] Properties to set
         */
        function Player(properties) {
            this.owns = [];
            this.votedPlayers = [];
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * Player name.
         * @member {string} name
         * @memberof game.Player
         * @instance
         */
        Player.prototype.name = "";

        /**
         * Player uid.
         * @member {string} uid
         * @memberof game.Player
         * @instance
         */
        Player.prototype.uid = "";

        /**
         * Player image.
         * @member {string} image
         * @memberof game.Player
         * @instance
         */
        Player.prototype.image = "";

        /**
         * Player color.
         * @member {string} color
         * @memberof game.Player
         * @instance
         */
        Player.prototype.color = "";

        /**
         * Player score.
         * @member {number} score
         * @memberof game.Player
         * @instance
         */
        Player.prototype.score = 0;

        /**
         * Player round.
         * @member {number|null|undefined} round
         * @memberof game.Player
         * @instance
         */
        Player.prototype.round = null;

        /**
         * Player money.
         * @member {number|null|undefined} money
         * @memberof game.Player
         * @instance
         */
        Player.prototype.money = null;

        /**
         * Player owns.
         * @member {Array.<number>} owns
         * @memberof game.Player
         * @instance
         */
        Player.prototype.owns = $util.emptyArray;

        /**
         * Player position.
         * @member {number} position
         * @memberof game.Player
         * @instance
         */
        Player.prototype.position = 0;

        /**
         * Player isOnline.
         * @member {boolean} isOnline
         * @memberof game.Player
         * @instance
         */
        Player.prototype.isOnline = false;

        /**
         * Player isBankrupt.
         * @member {boolean} isBankrupt
         * @memberof game.Player
         * @instance
         */
        Player.prototype.isBankrupt = false;

        /**
         * Player votedPlayers.
         * @member {Array.<string>} votedPlayers
         * @memberof game.Player
         * @instance
         */
        Player.prototype.votedPlayers = $util.emptyArray;

        /**
         * Player isKicked.
         * @member {boolean} isKicked
         * @memberof game.Player
         * @instance
         */
        Player.prototype.isKicked = false;

        /**
         * Player isBot.
         * @member {boolean} isBot
         * @memberof game.Player
         * @instance
         */
        Player.prototype.isBot = false;

        /**
         * Player token.
         * @member {string} token
         * @memberof game.Player
         * @instance
         */
        Player.prototype.token = "";

        /**
         * Player dice.
         * @member {string} dice
         * @memberof game.Player
         * @instance
         */
        Player.prototype.dice = "";

        /**
         * Player deck.
         * @member {string} deck
         * @memberof game.Player
         * @instance
         */
        Player.prototype.deck = "";

        // OneOf field names bound to virtual getters and setters
        let $oneOfFields;

        /**
         * Player _round.
         * @member {"round"|undefined} _round
         * @memberof game.Player
         * @instance
         */
        Object.defineProperty(Player.prototype, "_round", {
            get: $util.oneOfGetter($oneOfFields = ["round"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Player _money.
         * @member {"money"|undefined} _money
         * @memberof game.Player
         * @instance
         */
        Object.defineProperty(Player.prototype, "_money", {
            get: $util.oneOfGetter($oneOfFields = ["money"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Creates a new Player instance using the specified properties.
         * @function create
         * @memberof game.Player
         * @static
         * @param {game.IPlayer=} [properties] Properties to set
         * @returns {game.Player} Player instance
         */
        Player.create = function create(properties) {
            return new Player(properties);
        };

        /**
         * Encodes the specified Player message. Does not implicitly {@link game.Player.verify|verify} messages.
         * @function encode
         * @memberof game.Player
         * @static
         * @param {game.IPlayer} message Player message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Player.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.name != null && Object.hasOwnProperty.call(message, "name"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.name);
            if (message.uid != null && Object.hasOwnProperty.call(message, "uid"))
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.uid);
            if (message.image != null && Object.hasOwnProperty.call(message, "image"))
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.image);
            if (message.color != null && Object.hasOwnProperty.call(message, "color"))
                writer.uint32(/* id 4, wireType 2 =*/34).string(message.color);
            if (message.score != null && Object.hasOwnProperty.call(message, "score"))
                writer.uint32(/* id 5, wireType 0 =*/40).int32(message.score);
            if (message.round != null && Object.hasOwnProperty.call(message, "round"))
                writer.uint32(/* id 6, wireType 0 =*/48).int32(message.round);
            if (message.money != null && Object.hasOwnProperty.call(message, "money"))
                writer.uint32(/* id 7, wireType 0 =*/56).int32(message.money);
            if (message.owns != null && message.owns.length) {
                writer.uint32(/* id 8, wireType 2 =*/66).fork();
                for (let i = 0; i < message.owns.length; ++i)
                    writer.int32(message.owns[i]);
                writer.ldelim();
            }
            if (message.position != null && Object.hasOwnProperty.call(message, "position"))
                writer.uint32(/* id 9, wireType 0 =*/72).int32(message.position);
            if (message.isOnline != null && Object.hasOwnProperty.call(message, "isOnline"))
                writer.uint32(/* id 10, wireType 0 =*/80).bool(message.isOnline);
            if (message.isBankrupt != null && Object.hasOwnProperty.call(message, "isBankrupt"))
                writer.uint32(/* id 11, wireType 0 =*/88).bool(message.isBankrupt);
            if (message.votedPlayers != null && message.votedPlayers.length)
                for (let i = 0; i < message.votedPlayers.length; ++i)
                    writer.uint32(/* id 12, wireType 2 =*/98).string(message.votedPlayers[i]);
            if (message.isKicked != null && Object.hasOwnProperty.call(message, "isKicked"))
                writer.uint32(/* id 13, wireType 0 =*/104).bool(message.isKicked);
            if (message.isBot != null && Object.hasOwnProperty.call(message, "isBot"))
                writer.uint32(/* id 14, wireType 0 =*/112).bool(message.isBot);
            if (message.token != null && Object.hasOwnProperty.call(message, "token"))
                writer.uint32(/* id 15, wireType 2 =*/122).string(message.token);
            if (message.dice != null && Object.hasOwnProperty.call(message, "dice"))
                writer.uint32(/* id 16, wireType 2 =*/130).string(message.dice);
            if (message.deck != null && Object.hasOwnProperty.call(message, "deck"))
                writer.uint32(/* id 17, wireType 2 =*/138).string(message.deck);
            return writer;
        };

        /**
         * Encodes the specified Player message, length delimited. Does not implicitly {@link game.Player.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.Player
         * @static
         * @param {game.IPlayer} message Player message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Player.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a Player message from the specified reader or buffer.
         * @function decode
         * @memberof game.Player
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.Player} Player
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Player.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.Player();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.name = reader.string();
                        break;
                    }
                case 2: {
                        message.uid = reader.string();
                        break;
                    }
                case 3: {
                        message.image = reader.string();
                        break;
                    }
                case 4: {
                        message.color = reader.string();
                        break;
                    }
                case 5: {
                        message.score = reader.int32();
                        break;
                    }
                case 6: {
                        message.round = reader.int32();
                        break;
                    }
                case 7: {
                        message.money = reader.int32();
                        break;
                    }
                case 8: {
                        if (!(message.owns && message.owns.length))
                            message.owns = [];
                        if ((tag & 7) === 2) {
                            let end2 = reader.uint32() + reader.pos;
                            while (reader.pos < end2)
                                message.owns.push(reader.int32());
                        } else
                            message.owns.push(reader.int32());
                        break;
                    }
                case 9: {
                        message.position = reader.int32();
                        break;
                    }
                case 10: {
                        message.isOnline = reader.bool();
                        break;
                    }
                case 11: {
                        message.isBankrupt = reader.bool();
                        break;
                    }
                case 12: {
                        if (!(message.votedPlayers && message.votedPlayers.length))
                            message.votedPlayers = [];
                        message.votedPlayers.push(reader.string());
                        break;
                    }
                case 13: {
                        message.isKicked = reader.bool();
                        break;
                    }
                case 14: {
                        message.isBot = reader.bool();
                        break;
                    }
                case 15: {
                        message.token = reader.string();
                        break;
                    }
                case 16: {
                        message.dice = reader.string();
                        break;
                    }
                case 17: {
                        message.deck = reader.string();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a Player message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.Player
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.Player} Player
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Player.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a Player message.
         * @function verify
         * @memberof game.Player
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        Player.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            let properties = {};
            if (message.name != null && message.hasOwnProperty("name"))
                if (!$util.isString(message.name))
                    return "name: string expected";
            if (message.uid != null && message.hasOwnProperty("uid"))
                if (!$util.isString(message.uid))
                    return "uid: string expected";
            if (message.image != null && message.hasOwnProperty("image"))
                if (!$util.isString(message.image))
                    return "image: string expected";
            if (message.color != null && message.hasOwnProperty("color"))
                if (!$util.isString(message.color))
                    return "color: string expected";
            if (message.score != null && message.hasOwnProperty("score"))
                if (!$util.isInteger(message.score))
                    return "score: integer expected";
            if (message.round != null && message.hasOwnProperty("round")) {
                properties._round = 1;
                if (!$util.isInteger(message.round))
                    return "round: integer expected";
            }
            if (message.money != null && message.hasOwnProperty("money")) {
                properties._money = 1;
                if (!$util.isInteger(message.money))
                    return "money: integer expected";
            }
            if (message.owns != null && message.hasOwnProperty("owns")) {
                if (!Array.isArray(message.owns))
                    return "owns: array expected";
                for (let i = 0; i < message.owns.length; ++i)
                    if (!$util.isInteger(message.owns[i]))
                        return "owns: integer[] expected";
            }
            if (message.position != null && message.hasOwnProperty("position"))
                if (!$util.isInteger(message.position))
                    return "position: integer expected";
            if (message.isOnline != null && message.hasOwnProperty("isOnline"))
                if (typeof message.isOnline !== "boolean")
                    return "isOnline: boolean expected";
            if (message.isBankrupt != null && message.hasOwnProperty("isBankrupt"))
                if (typeof message.isBankrupt !== "boolean")
                    return "isBankrupt: boolean expected";
            if (message.votedPlayers != null && message.hasOwnProperty("votedPlayers")) {
                if (!Array.isArray(message.votedPlayers))
                    return "votedPlayers: array expected";
                for (let i = 0; i < message.votedPlayers.length; ++i)
                    if (!$util.isString(message.votedPlayers[i]))
                        return "votedPlayers: string[] expected";
            }
            if (message.isKicked != null && message.hasOwnProperty("isKicked"))
                if (typeof message.isKicked !== "boolean")
                    return "isKicked: boolean expected";
            if (message.isBot != null && message.hasOwnProperty("isBot"))
                if (typeof message.isBot !== "boolean")
                    return "isBot: boolean expected";
            if (message.token != null && message.hasOwnProperty("token"))
                if (!$util.isString(message.token))
                    return "token: string expected";
            if (message.dice != null && message.hasOwnProperty("dice"))
                if (!$util.isString(message.dice))
                    return "dice: string expected";
            if (message.deck != null && message.hasOwnProperty("deck"))
                if (!$util.isString(message.deck))
                    return "deck: string expected";
            return null;
        };

        /**
         * Creates a Player message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.Player
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.Player} Player
         */
        Player.fromObject = function fromObject(object) {
            if (object instanceof $root.game.Player)
                return object;
            let message = new $root.game.Player();
            if (object.name != null)
                message.name = String(object.name);
            if (object.uid != null)
                message.uid = String(object.uid);
            if (object.image != null)
                message.image = String(object.image);
            if (object.color != null)
                message.color = String(object.color);
            if (object.score != null)
                message.score = object.score | 0;
            if (object.round != null)
                message.round = object.round | 0;
            if (object.money != null)
                message.money = object.money | 0;
            if (object.owns) {
                if (!Array.isArray(object.owns))
                    throw TypeError(".game.Player.owns: array expected");
                message.owns = [];
                for (let i = 0; i < object.owns.length; ++i)
                    message.owns[i] = object.owns[i] | 0;
            }
            if (object.position != null)
                message.position = object.position | 0;
            if (object.isOnline != null)
                message.isOnline = Boolean(object.isOnline);
            if (object.isBankrupt != null)
                message.isBankrupt = Boolean(object.isBankrupt);
            if (object.votedPlayers) {
                if (!Array.isArray(object.votedPlayers))
                    throw TypeError(".game.Player.votedPlayers: array expected");
                message.votedPlayers = [];
                for (let i = 0; i < object.votedPlayers.length; ++i)
                    message.votedPlayers[i] = String(object.votedPlayers[i]);
            }
            if (object.isKicked != null)
                message.isKicked = Boolean(object.isKicked);
            if (object.isBot != null)
                message.isBot = Boolean(object.isBot);
            if (object.token != null)
                message.token = String(object.token);
            if (object.dice != null)
                message.dice = String(object.dice);
            if (object.deck != null)
                message.deck = String(object.deck);
            return message;
        };

        /**
         * Creates a plain object from a Player message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.Player
         * @static
         * @param {game.Player} message Player
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        Player.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.arrays || options.defaults) {
                object.owns = [];
                object.votedPlayers = [];
            }
            if (options.defaults) {
                object.name = "";
                object.uid = "";
                object.image = "";
                object.color = "";
                object.score = 0;
                object.position = 0;
                object.isOnline = false;
                object.isBankrupt = false;
                object.isKicked = false;
                object.isBot = false;
                object.token = "";
                object.dice = "";
                object.deck = "";
            }
            if (message.name != null && message.hasOwnProperty("name"))
                object.name = message.name;
            if (message.uid != null && message.hasOwnProperty("uid"))
                object.uid = message.uid;
            if (message.image != null && message.hasOwnProperty("image"))
                object.image = message.image;
            if (message.color != null && message.hasOwnProperty("color"))
                object.color = message.color;
            if (message.score != null && message.hasOwnProperty("score"))
                object.score = message.score;
            if (message.round != null && message.hasOwnProperty("round")) {
                object.round = message.round;
                if (options.oneofs)
                    object._round = "round";
            }
            if (message.money != null && message.hasOwnProperty("money")) {
                object.money = message.money;
                if (options.oneofs)
                    object._money = "money";
            }
            if (message.owns && message.owns.length) {
                object.owns = [];
                for (let j = 0; j < message.owns.length; ++j)
                    object.owns[j] = message.owns[j];
            }
            if (message.position != null && message.hasOwnProperty("position"))
                object.position = message.position;
            if (message.isOnline != null && message.hasOwnProperty("isOnline"))
                object.isOnline = message.isOnline;
            if (message.isBankrupt != null && message.hasOwnProperty("isBankrupt"))
                object.isBankrupt = message.isBankrupt;
            if (message.votedPlayers && message.votedPlayers.length) {
                object.votedPlayers = [];
                for (let j = 0; j < message.votedPlayers.length; ++j)
                    object.votedPlayers[j] = message.votedPlayers[j];
            }
            if (message.isKicked != null && message.hasOwnProperty("isKicked"))
                object.isKicked = message.isKicked;
            if (message.isBot != null && message.hasOwnProperty("isBot"))
                object.isBot = message.isBot;
            if (message.token != null && message.hasOwnProperty("token"))
                object.token = message.token;
            if (message.dice != null && message.hasOwnProperty("dice"))
                object.dice = message.dice;
            if (message.deck != null && message.hasOwnProperty("deck"))
                object.deck = message.deck;
            return object;
        };

        /**
         * Converts this Player to JSON.
         * @function toJSON
         * @memberof game.Player
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        Player.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for Player
         * @function getTypeUrl
         * @memberof game.Player
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        Player.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.Player";
        };

        return Player;
    })();

    game.Score = (function() {

        /**
         * Properties of a Score.
         * @memberof game
         * @interface IScore
         * @property {string|null} [uid] Score uid
         * @property {number|null} [score] Score score
         */

        /**
         * Constructs a new Score.
         * @memberof game
         * @classdesc Represents a Score.
         * @implements IScore
         * @constructor
         * @param {game.IScore=} [properties] Properties to set
         */
        function Score(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * Score uid.
         * @member {string} uid
         * @memberof game.Score
         * @instance
         */
        Score.prototype.uid = "";

        /**
         * Score score.
         * @member {number} score
         * @memberof game.Score
         * @instance
         */
        Score.prototype.score = 0;

        /**
         * Creates a new Score instance using the specified properties.
         * @function create
         * @memberof game.Score
         * @static
         * @param {game.IScore=} [properties] Properties to set
         * @returns {game.Score} Score instance
         */
        Score.create = function create(properties) {
            return new Score(properties);
        };

        /**
         * Encodes the specified Score message. Does not implicitly {@link game.Score.verify|verify} messages.
         * @function encode
         * @memberof game.Score
         * @static
         * @param {game.IScore} message Score message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Score.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.uid != null && Object.hasOwnProperty.call(message, "uid"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.uid);
            if (message.score != null && Object.hasOwnProperty.call(message, "score"))
                writer.uint32(/* id 2, wireType 0 =*/16).int32(message.score);
            return writer;
        };

        /**
         * Encodes the specified Score message, length delimited. Does not implicitly {@link game.Score.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.Score
         * @static
         * @param {game.IScore} message Score message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Score.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a Score message from the specified reader or buffer.
         * @function decode
         * @memberof game.Score
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.Score} Score
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Score.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.Score();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.uid = reader.string();
                        break;
                    }
                case 2: {
                        message.score = reader.int32();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a Score message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.Score
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.Score} Score
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Score.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a Score message.
         * @function verify
         * @memberof game.Score
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        Score.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.uid != null && message.hasOwnProperty("uid"))
                if (!$util.isString(message.uid))
                    return "uid: string expected";
            if (message.score != null && message.hasOwnProperty("score"))
                if (!$util.isInteger(message.score))
                    return "score: integer expected";
            return null;
        };

        /**
         * Creates a Score message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.Score
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.Score} Score
         */
        Score.fromObject = function fromObject(object) {
            if (object instanceof $root.game.Score)
                return object;
            let message = new $root.game.Score();
            if (object.uid != null)
                message.uid = String(object.uid);
            if (object.score != null)
                message.score = object.score | 0;
            return message;
        };

        /**
         * Creates a plain object from a Score message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.Score
         * @static
         * @param {game.Score} message Score
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        Score.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.uid = "";
                object.score = 0;
            }
            if (message.uid != null && message.hasOwnProperty("uid"))
                object.uid = message.uid;
            if (message.score != null && message.hasOwnProperty("score"))
                object.score = message.score;
            return object;
        };

        /**
         * Converts this Score to JSON.
         * @function toJSON
         * @memberof game.Score
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        Score.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for Score
         * @function getTypeUrl
         * @memberof game.Score
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        Score.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.Score";
        };

        return Score;
    })();

    game.trade = (function() {

        /**
         * Properties of a trade.
         * @memberof game
         * @interface Itrade
         * @property {string|null} [payer] trade payer
         * @property {string|null} [receiver] trade receiver
         * @property {number|null} [payerMoney] trade payerMoney
         * @property {number|null} [receiverMoney] trade receiverMoney
         * @property {Array.<number>|null} [payerOwns] trade payerOwns
         * @property {Array.<number>|null} [receiverOwns] trade receiverOwns
         * @property {string|null} [tradeType] trade tradeType
         * @property {string|null} [tradeId] trade tradeId
         * @property {string|null} [tradeStatus] trade tradeStatus
         */

        /**
         * Constructs a new trade.
         * @memberof game
         * @classdesc Represents a trade.
         * @implements Itrade
         * @constructor
         * @param {game.Itrade=} [properties] Properties to set
         */
        function trade(properties) {
            this.payerOwns = [];
            this.receiverOwns = [];
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * trade payer.
         * @member {string} payer
         * @memberof game.trade
         * @instance
         */
        trade.prototype.payer = "";

        /**
         * trade receiver.
         * @member {string} receiver
         * @memberof game.trade
         * @instance
         */
        trade.prototype.receiver = "";

        /**
         * trade payerMoney.
         * @member {number|null|undefined} payerMoney
         * @memberof game.trade
         * @instance
         */
        trade.prototype.payerMoney = null;

        /**
         * trade receiverMoney.
         * @member {number|null|undefined} receiverMoney
         * @memberof game.trade
         * @instance
         */
        trade.prototype.receiverMoney = null;

        /**
         * trade payerOwns.
         * @member {Array.<number>} payerOwns
         * @memberof game.trade
         * @instance
         */
        trade.prototype.payerOwns = $util.emptyArray;

        /**
         * trade receiverOwns.
         * @member {Array.<number>} receiverOwns
         * @memberof game.trade
         * @instance
         */
        trade.prototype.receiverOwns = $util.emptyArray;

        /**
         * trade tradeType.
         * @member {string} tradeType
         * @memberof game.trade
         * @instance
         */
        trade.prototype.tradeType = "";

        /**
         * trade tradeId.
         * @member {string} tradeId
         * @memberof game.trade
         * @instance
         */
        trade.prototype.tradeId = "";

        /**
         * trade tradeStatus.
         * @member {string} tradeStatus
         * @memberof game.trade
         * @instance
         */
        trade.prototype.tradeStatus = "";

        // OneOf field names bound to virtual getters and setters
        let $oneOfFields;

        /**
         * trade _payerMoney.
         * @member {"payerMoney"|undefined} _payerMoney
         * @memberof game.trade
         * @instance
         */
        Object.defineProperty(trade.prototype, "_payerMoney", {
            get: $util.oneOfGetter($oneOfFields = ["payerMoney"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * trade _receiverMoney.
         * @member {"receiverMoney"|undefined} _receiverMoney
         * @memberof game.trade
         * @instance
         */
        Object.defineProperty(trade.prototype, "_receiverMoney", {
            get: $util.oneOfGetter($oneOfFields = ["receiverMoney"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Creates a new trade instance using the specified properties.
         * @function create
         * @memberof game.trade
         * @static
         * @param {game.Itrade=} [properties] Properties to set
         * @returns {game.trade} trade instance
         */
        trade.create = function create(properties) {
            return new trade(properties);
        };

        /**
         * Encodes the specified trade message. Does not implicitly {@link game.trade.verify|verify} messages.
         * @function encode
         * @memberof game.trade
         * @static
         * @param {game.Itrade} message trade message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        trade.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.payer != null && Object.hasOwnProperty.call(message, "payer"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.payer);
            if (message.receiver != null && Object.hasOwnProperty.call(message, "receiver"))
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.receiver);
            if (message.payerMoney != null && Object.hasOwnProperty.call(message, "payerMoney"))
                writer.uint32(/* id 3, wireType 0 =*/24).int32(message.payerMoney);
            if (message.receiverMoney != null && Object.hasOwnProperty.call(message, "receiverMoney"))
                writer.uint32(/* id 4, wireType 0 =*/32).int32(message.receiverMoney);
            if (message.payerOwns != null && message.payerOwns.length) {
                writer.uint32(/* id 5, wireType 2 =*/42).fork();
                for (let i = 0; i < message.payerOwns.length; ++i)
                    writer.int32(message.payerOwns[i]);
                writer.ldelim();
            }
            if (message.receiverOwns != null && message.receiverOwns.length) {
                writer.uint32(/* id 6, wireType 2 =*/50).fork();
                for (let i = 0; i < message.receiverOwns.length; ++i)
                    writer.int32(message.receiverOwns[i]);
                writer.ldelim();
            }
            if (message.tradeType != null && Object.hasOwnProperty.call(message, "tradeType"))
                writer.uint32(/* id 7, wireType 2 =*/58).string(message.tradeType);
            if (message.tradeId != null && Object.hasOwnProperty.call(message, "tradeId"))
                writer.uint32(/* id 8, wireType 2 =*/66).string(message.tradeId);
            if (message.tradeStatus != null && Object.hasOwnProperty.call(message, "tradeStatus"))
                writer.uint32(/* id 9, wireType 2 =*/74).string(message.tradeStatus);
            return writer;
        };

        /**
         * Encodes the specified trade message, length delimited. Does not implicitly {@link game.trade.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.trade
         * @static
         * @param {game.Itrade} message trade message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        trade.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a trade message from the specified reader or buffer.
         * @function decode
         * @memberof game.trade
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.trade} trade
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        trade.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.trade();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.payer = reader.string();
                        break;
                    }
                case 2: {
                        message.receiver = reader.string();
                        break;
                    }
                case 3: {
                        message.payerMoney = reader.int32();
                        break;
                    }
                case 4: {
                        message.receiverMoney = reader.int32();
                        break;
                    }
                case 5: {
                        if (!(message.payerOwns && message.payerOwns.length))
                            message.payerOwns = [];
                        if ((tag & 7) === 2) {
                            let end2 = reader.uint32() + reader.pos;
                            while (reader.pos < end2)
                                message.payerOwns.push(reader.int32());
                        } else
                            message.payerOwns.push(reader.int32());
                        break;
                    }
                case 6: {
                        if (!(message.receiverOwns && message.receiverOwns.length))
                            message.receiverOwns = [];
                        if ((tag & 7) === 2) {
                            let end2 = reader.uint32() + reader.pos;
                            while (reader.pos < end2)
                                message.receiverOwns.push(reader.int32());
                        } else
                            message.receiverOwns.push(reader.int32());
                        break;
                    }
                case 7: {
                        message.tradeType = reader.string();
                        break;
                    }
                case 8: {
                        message.tradeId = reader.string();
                        break;
                    }
                case 9: {
                        message.tradeStatus = reader.string();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a trade message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.trade
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.trade} trade
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        trade.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a trade message.
         * @function verify
         * @memberof game.trade
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        trade.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            let properties = {};
            if (message.payer != null && message.hasOwnProperty("payer"))
                if (!$util.isString(message.payer))
                    return "payer: string expected";
            if (message.receiver != null && message.hasOwnProperty("receiver"))
                if (!$util.isString(message.receiver))
                    return "receiver: string expected";
            if (message.payerMoney != null && message.hasOwnProperty("payerMoney")) {
                properties._payerMoney = 1;
                if (!$util.isInteger(message.payerMoney))
                    return "payerMoney: integer expected";
            }
            if (message.receiverMoney != null && message.hasOwnProperty("receiverMoney")) {
                properties._receiverMoney = 1;
                if (!$util.isInteger(message.receiverMoney))
                    return "receiverMoney: integer expected";
            }
            if (message.payerOwns != null && message.hasOwnProperty("payerOwns")) {
                if (!Array.isArray(message.payerOwns))
                    return "payerOwns: array expected";
                for (let i = 0; i < message.payerOwns.length; ++i)
                    if (!$util.isInteger(message.payerOwns[i]))
                        return "payerOwns: integer[] expected";
            }
            if (message.receiverOwns != null && message.hasOwnProperty("receiverOwns")) {
                if (!Array.isArray(message.receiverOwns))
                    return "receiverOwns: array expected";
                for (let i = 0; i < message.receiverOwns.length; ++i)
                    if (!$util.isInteger(message.receiverOwns[i]))
                        return "receiverOwns: integer[] expected";
            }
            if (message.tradeType != null && message.hasOwnProperty("tradeType"))
                if (!$util.isString(message.tradeType))
                    return "tradeType: string expected";
            if (message.tradeId != null && message.hasOwnProperty("tradeId"))
                if (!$util.isString(message.tradeId))
                    return "tradeId: string expected";
            if (message.tradeStatus != null && message.hasOwnProperty("tradeStatus"))
                if (!$util.isString(message.tradeStatus))
                    return "tradeStatus: string expected";
            return null;
        };

        /**
         * Creates a trade message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.trade
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.trade} trade
         */
        trade.fromObject = function fromObject(object) {
            if (object instanceof $root.game.trade)
                return object;
            let message = new $root.game.trade();
            if (object.payer != null)
                message.payer = String(object.payer);
            if (object.receiver != null)
                message.receiver = String(object.receiver);
            if (object.payerMoney != null)
                message.payerMoney = object.payerMoney | 0;
            if (object.receiverMoney != null)
                message.receiverMoney = object.receiverMoney | 0;
            if (object.payerOwns) {
                if (!Array.isArray(object.payerOwns))
                    throw TypeError(".game.trade.payerOwns: array expected");
                message.payerOwns = [];
                for (let i = 0; i < object.payerOwns.length; ++i)
                    message.payerOwns[i] = object.payerOwns[i] | 0;
            }
            if (object.receiverOwns) {
                if (!Array.isArray(object.receiverOwns))
                    throw TypeError(".game.trade.receiverOwns: array expected");
                message.receiverOwns = [];
                for (let i = 0; i < object.receiverOwns.length; ++i)
                    message.receiverOwns[i] = object.receiverOwns[i] | 0;
            }
            if (object.tradeType != null)
                message.tradeType = String(object.tradeType);
            if (object.tradeId != null)
                message.tradeId = String(object.tradeId);
            if (object.tradeStatus != null)
                message.tradeStatus = String(object.tradeStatus);
            return message;
        };

        /**
         * Creates a plain object from a trade message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.trade
         * @static
         * @param {game.trade} message trade
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        trade.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.arrays || options.defaults) {
                object.payerOwns = [];
                object.receiverOwns = [];
            }
            if (options.defaults) {
                object.payer = "";
                object.receiver = "";
                object.tradeType = "";
                object.tradeId = "";
                object.tradeStatus = "";
            }
            if (message.payer != null && message.hasOwnProperty("payer"))
                object.payer = message.payer;
            if (message.receiver != null && message.hasOwnProperty("receiver"))
                object.receiver = message.receiver;
            if (message.payerMoney != null && message.hasOwnProperty("payerMoney")) {
                object.payerMoney = message.payerMoney;
                if (options.oneofs)
                    object._payerMoney = "payerMoney";
            }
            if (message.receiverMoney != null && message.hasOwnProperty("receiverMoney")) {
                object.receiverMoney = message.receiverMoney;
                if (options.oneofs)
                    object._receiverMoney = "receiverMoney";
            }
            if (message.payerOwns && message.payerOwns.length) {
                object.payerOwns = [];
                for (let j = 0; j < message.payerOwns.length; ++j)
                    object.payerOwns[j] = message.payerOwns[j];
            }
            if (message.receiverOwns && message.receiverOwns.length) {
                object.receiverOwns = [];
                for (let j = 0; j < message.receiverOwns.length; ++j)
                    object.receiverOwns[j] = message.receiverOwns[j];
            }
            if (message.tradeType != null && message.hasOwnProperty("tradeType"))
                object.tradeType = message.tradeType;
            if (message.tradeId != null && message.hasOwnProperty("tradeId"))
                object.tradeId = message.tradeId;
            if (message.tradeStatus != null && message.hasOwnProperty("tradeStatus"))
                object.tradeStatus = message.tradeStatus;
            return object;
        };

        /**
         * Converts this trade to JSON.
         * @function toJSON
         * @memberof game.trade
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        trade.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for trade
         * @function getTypeUrl
         * @memberof game.trade
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        trade.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.trade";
        };

        return trade;
    })();

    game.CardUpdate = (function() {

        /**
         * Properties of a CardUpdate.
         * @memberof game
         * @interface ICardUpdate
         * @property {number|null} [position] CardUpdate position
         * @property {number|null} [level] CardUpdate level
         */

        /**
         * Constructs a new CardUpdate.
         * @memberof game
         * @classdesc Represents a CardUpdate.
         * @implements ICardUpdate
         * @constructor
         * @param {game.ICardUpdate=} [properties] Properties to set
         */
        function CardUpdate(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * CardUpdate position.
         * @member {number} position
         * @memberof game.CardUpdate
         * @instance
         */
        CardUpdate.prototype.position = 0;

        /**
         * CardUpdate level.
         * @member {number} level
         * @memberof game.CardUpdate
         * @instance
         */
        CardUpdate.prototype.level = 0;

        /**
         * Creates a new CardUpdate instance using the specified properties.
         * @function create
         * @memberof game.CardUpdate
         * @static
         * @param {game.ICardUpdate=} [properties] Properties to set
         * @returns {game.CardUpdate} CardUpdate instance
         */
        CardUpdate.create = function create(properties) {
            return new CardUpdate(properties);
        };

        /**
         * Encodes the specified CardUpdate message. Does not implicitly {@link game.CardUpdate.verify|verify} messages.
         * @function encode
         * @memberof game.CardUpdate
         * @static
         * @param {game.ICardUpdate} message CardUpdate message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        CardUpdate.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.position != null && Object.hasOwnProperty.call(message, "position"))
                writer.uint32(/* id 1, wireType 0 =*/8).int32(message.position);
            if (message.level != null && Object.hasOwnProperty.call(message, "level"))
                writer.uint32(/* id 2, wireType 0 =*/16).int32(message.level);
            return writer;
        };

        /**
         * Encodes the specified CardUpdate message, length delimited. Does not implicitly {@link game.CardUpdate.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.CardUpdate
         * @static
         * @param {game.ICardUpdate} message CardUpdate message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        CardUpdate.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a CardUpdate message from the specified reader or buffer.
         * @function decode
         * @memberof game.CardUpdate
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.CardUpdate} CardUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        CardUpdate.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.CardUpdate();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.position = reader.int32();
                        break;
                    }
                case 2: {
                        message.level = reader.int32();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a CardUpdate message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.CardUpdate
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.CardUpdate} CardUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        CardUpdate.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a CardUpdate message.
         * @function verify
         * @memberof game.CardUpdate
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        CardUpdate.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.position != null && message.hasOwnProperty("position"))
                if (!$util.isInteger(message.position))
                    return "position: integer expected";
            if (message.level != null && message.hasOwnProperty("level"))
                if (!$util.isInteger(message.level))
                    return "level: integer expected";
            return null;
        };

        /**
         * Creates a CardUpdate message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.CardUpdate
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.CardUpdate} CardUpdate
         */
        CardUpdate.fromObject = function fromObject(object) {
            if (object instanceof $root.game.CardUpdate)
                return object;
            let message = new $root.game.CardUpdate();
            if (object.position != null)
                message.position = object.position | 0;
            if (object.level != null)
                message.level = object.level | 0;
            return message;
        };

        /**
         * Creates a plain object from a CardUpdate message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.CardUpdate
         * @static
         * @param {game.CardUpdate} message CardUpdate
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        CardUpdate.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.position = 0;
                object.level = 0;
            }
            if (message.position != null && message.hasOwnProperty("position"))
                object.position = message.position;
            if (message.level != null && message.hasOwnProperty("level"))
                object.level = message.level;
            return object;
        };

        /**
         * Converts this CardUpdate to JSON.
         * @function toJSON
         * @memberof game.CardUpdate
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        CardUpdate.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for CardUpdate
         * @function getTypeUrl
         * @memberof game.CardUpdate
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        CardUpdate.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.CardUpdate";
        };

        return CardUpdate;
    })();

    game.moneyUpdate = (function() {

        /**
         * Properties of a moneyUpdate.
         * @memberof game
         * @interface ImoneyUpdate
         * @property {string|null} [playerUid] moneyUpdate playerUid
         * @property {number|null} [money] moneyUpdate money
         * @property {number|null} [isSpecial] moneyUpdate isSpecial
         */

        /**
         * Constructs a new moneyUpdate.
         * @memberof game
         * @classdesc Represents a moneyUpdate.
         * @implements ImoneyUpdate
         * @constructor
         * @param {game.ImoneyUpdate=} [properties] Properties to set
         */
        function moneyUpdate(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * moneyUpdate playerUid.
         * @member {string} playerUid
         * @memberof game.moneyUpdate
         * @instance
         */
        moneyUpdate.prototype.playerUid = "";

        /**
         * moneyUpdate money.
         * @member {number|null|undefined} money
         * @memberof game.moneyUpdate
         * @instance
         */
        moneyUpdate.prototype.money = null;

        /**
         * moneyUpdate isSpecial.
         * @member {number|null|undefined} isSpecial
         * @memberof game.moneyUpdate
         * @instance
         */
        moneyUpdate.prototype.isSpecial = null;

        // OneOf field names bound to virtual getters and setters
        let $oneOfFields;

        /**
         * moneyUpdate _money.
         * @member {"money"|undefined} _money
         * @memberof game.moneyUpdate
         * @instance
         */
        Object.defineProperty(moneyUpdate.prototype, "_money", {
            get: $util.oneOfGetter($oneOfFields = ["money"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * moneyUpdate _isSpecial.
         * @member {"isSpecial"|undefined} _isSpecial
         * @memberof game.moneyUpdate
         * @instance
         */
        Object.defineProperty(moneyUpdate.prototype, "_isSpecial", {
            get: $util.oneOfGetter($oneOfFields = ["isSpecial"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Creates a new moneyUpdate instance using the specified properties.
         * @function create
         * @memberof game.moneyUpdate
         * @static
         * @param {game.ImoneyUpdate=} [properties] Properties to set
         * @returns {game.moneyUpdate} moneyUpdate instance
         */
        moneyUpdate.create = function create(properties) {
            return new moneyUpdate(properties);
        };

        /**
         * Encodes the specified moneyUpdate message. Does not implicitly {@link game.moneyUpdate.verify|verify} messages.
         * @function encode
         * @memberof game.moneyUpdate
         * @static
         * @param {game.ImoneyUpdate} message moneyUpdate message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        moneyUpdate.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.playerUid != null && Object.hasOwnProperty.call(message, "playerUid"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.playerUid);
            if (message.money != null && Object.hasOwnProperty.call(message, "money"))
                writer.uint32(/* id 2, wireType 0 =*/16).int32(message.money);
            if (message.isSpecial != null && Object.hasOwnProperty.call(message, "isSpecial"))
                writer.uint32(/* id 3, wireType 0 =*/24).int32(message.isSpecial);
            return writer;
        };

        /**
         * Encodes the specified moneyUpdate message, length delimited. Does not implicitly {@link game.moneyUpdate.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.moneyUpdate
         * @static
         * @param {game.ImoneyUpdate} message moneyUpdate message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        moneyUpdate.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a moneyUpdate message from the specified reader or buffer.
         * @function decode
         * @memberof game.moneyUpdate
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.moneyUpdate} moneyUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        moneyUpdate.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.moneyUpdate();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.playerUid = reader.string();
                        break;
                    }
                case 2: {
                        message.money = reader.int32();
                        break;
                    }
                case 3: {
                        message.isSpecial = reader.int32();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a moneyUpdate message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.moneyUpdate
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.moneyUpdate} moneyUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        moneyUpdate.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a moneyUpdate message.
         * @function verify
         * @memberof game.moneyUpdate
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        moneyUpdate.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            let properties = {};
            if (message.playerUid != null && message.hasOwnProperty("playerUid"))
                if (!$util.isString(message.playerUid))
                    return "playerUid: string expected";
            if (message.money != null && message.hasOwnProperty("money")) {
                properties._money = 1;
                if (!$util.isInteger(message.money))
                    return "money: integer expected";
            }
            if (message.isSpecial != null && message.hasOwnProperty("isSpecial")) {
                properties._isSpecial = 1;
                if (!$util.isInteger(message.isSpecial))
                    return "isSpecial: integer expected";
            }
            return null;
        };

        /**
         * Creates a moneyUpdate message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.moneyUpdate
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.moneyUpdate} moneyUpdate
         */
        moneyUpdate.fromObject = function fromObject(object) {
            if (object instanceof $root.game.moneyUpdate)
                return object;
            let message = new $root.game.moneyUpdate();
            if (object.playerUid != null)
                message.playerUid = String(object.playerUid);
            if (object.money != null)
                message.money = object.money | 0;
            if (object.isSpecial != null)
                message.isSpecial = object.isSpecial | 0;
            return message;
        };

        /**
         * Creates a plain object from a moneyUpdate message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.moneyUpdate
         * @static
         * @param {game.moneyUpdate} message moneyUpdate
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        moneyUpdate.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults)
                object.playerUid = "";
            if (message.playerUid != null && message.hasOwnProperty("playerUid"))
                object.playerUid = message.playerUid;
            if (message.money != null && message.hasOwnProperty("money")) {
                object.money = message.money;
                if (options.oneofs)
                    object._money = "money";
            }
            if (message.isSpecial != null && message.hasOwnProperty("isSpecial")) {
                object.isSpecial = message.isSpecial;
                if (options.oneofs)
                    object._isSpecial = "isSpecial";
            }
            return object;
        };

        /**
         * Converts this moneyUpdate to JSON.
         * @function toJSON
         * @memberof game.moneyUpdate
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        moneyUpdate.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for moneyUpdate
         * @function getTypeUrl
         * @memberof game.moneyUpdate
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        moneyUpdate.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.moneyUpdate";
        };

        return moneyUpdate;
    })();

    game.multiPlayerMoneyUpdate = (function() {

        /**
         * Properties of a multiPlayerMoneyUpdate.
         * @memberof game
         * @interface ImultiPlayerMoneyUpdate
         * @property {Array.<game.ImoneyUpdate>|null} [moneyUpdates] multiPlayerMoneyUpdate moneyUpdates
         */

        /**
         * Constructs a new multiPlayerMoneyUpdate.
         * @memberof game
         * @classdesc Represents a multiPlayerMoneyUpdate.
         * @implements ImultiPlayerMoneyUpdate
         * @constructor
         * @param {game.ImultiPlayerMoneyUpdate=} [properties] Properties to set
         */
        function multiPlayerMoneyUpdate(properties) {
            this.moneyUpdates = [];
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * multiPlayerMoneyUpdate moneyUpdates.
         * @member {Array.<game.ImoneyUpdate>} moneyUpdates
         * @memberof game.multiPlayerMoneyUpdate
         * @instance
         */
        multiPlayerMoneyUpdate.prototype.moneyUpdates = $util.emptyArray;

        /**
         * Creates a new multiPlayerMoneyUpdate instance using the specified properties.
         * @function create
         * @memberof game.multiPlayerMoneyUpdate
         * @static
         * @param {game.ImultiPlayerMoneyUpdate=} [properties] Properties to set
         * @returns {game.multiPlayerMoneyUpdate} multiPlayerMoneyUpdate instance
         */
        multiPlayerMoneyUpdate.create = function create(properties) {
            return new multiPlayerMoneyUpdate(properties);
        };

        /**
         * Encodes the specified multiPlayerMoneyUpdate message. Does not implicitly {@link game.multiPlayerMoneyUpdate.verify|verify} messages.
         * @function encode
         * @memberof game.multiPlayerMoneyUpdate
         * @static
         * @param {game.ImultiPlayerMoneyUpdate} message multiPlayerMoneyUpdate message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        multiPlayerMoneyUpdate.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.moneyUpdates != null && message.moneyUpdates.length)
                for (let i = 0; i < message.moneyUpdates.length; ++i)
                    $root.game.moneyUpdate.encode(message.moneyUpdates[i], writer.uint32(/* id 1, wireType 2 =*/10).fork()).ldelim();
            return writer;
        };

        /**
         * Encodes the specified multiPlayerMoneyUpdate message, length delimited. Does not implicitly {@link game.multiPlayerMoneyUpdate.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.multiPlayerMoneyUpdate
         * @static
         * @param {game.ImultiPlayerMoneyUpdate} message multiPlayerMoneyUpdate message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        multiPlayerMoneyUpdate.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a multiPlayerMoneyUpdate message from the specified reader or buffer.
         * @function decode
         * @memberof game.multiPlayerMoneyUpdate
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.multiPlayerMoneyUpdate} multiPlayerMoneyUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        multiPlayerMoneyUpdate.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.multiPlayerMoneyUpdate();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        if (!(message.moneyUpdates && message.moneyUpdates.length))
                            message.moneyUpdates = [];
                        message.moneyUpdates.push($root.game.moneyUpdate.decode(reader, reader.uint32()));
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a multiPlayerMoneyUpdate message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.multiPlayerMoneyUpdate
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.multiPlayerMoneyUpdate} multiPlayerMoneyUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        multiPlayerMoneyUpdate.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a multiPlayerMoneyUpdate message.
         * @function verify
         * @memberof game.multiPlayerMoneyUpdate
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        multiPlayerMoneyUpdate.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.moneyUpdates != null && message.hasOwnProperty("moneyUpdates")) {
                if (!Array.isArray(message.moneyUpdates))
                    return "moneyUpdates: array expected";
                for (let i = 0; i < message.moneyUpdates.length; ++i) {
                    let error = $root.game.moneyUpdate.verify(message.moneyUpdates[i]);
                    if (error)
                        return "moneyUpdates." + error;
                }
            }
            return null;
        };

        /**
         * Creates a multiPlayerMoneyUpdate message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.multiPlayerMoneyUpdate
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.multiPlayerMoneyUpdate} multiPlayerMoneyUpdate
         */
        multiPlayerMoneyUpdate.fromObject = function fromObject(object) {
            if (object instanceof $root.game.multiPlayerMoneyUpdate)
                return object;
            let message = new $root.game.multiPlayerMoneyUpdate();
            if (object.moneyUpdates) {
                if (!Array.isArray(object.moneyUpdates))
                    throw TypeError(".game.multiPlayerMoneyUpdate.moneyUpdates: array expected");
                message.moneyUpdates = [];
                for (let i = 0; i < object.moneyUpdates.length; ++i) {
                    if (typeof object.moneyUpdates[i] !== "object")
                        throw TypeError(".game.multiPlayerMoneyUpdate.moneyUpdates: object expected");
                    message.moneyUpdates[i] = $root.game.moneyUpdate.fromObject(object.moneyUpdates[i]);
                }
            }
            return message;
        };

        /**
         * Creates a plain object from a multiPlayerMoneyUpdate message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.multiPlayerMoneyUpdate
         * @static
         * @param {game.multiPlayerMoneyUpdate} message multiPlayerMoneyUpdate
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        multiPlayerMoneyUpdate.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.arrays || options.defaults)
                object.moneyUpdates = [];
            if (message.moneyUpdates && message.moneyUpdates.length) {
                object.moneyUpdates = [];
                for (let j = 0; j < message.moneyUpdates.length; ++j)
                    object.moneyUpdates[j] = $root.game.moneyUpdate.toObject(message.moneyUpdates[j], options);
            }
            return object;
        };

        /**
         * Converts this multiPlayerMoneyUpdate to JSON.
         * @function toJSON
         * @memberof game.multiPlayerMoneyUpdate
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        multiPlayerMoneyUpdate.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for multiPlayerMoneyUpdate
         * @function getTypeUrl
         * @memberof game.multiPlayerMoneyUpdate
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        multiPlayerMoneyUpdate.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.multiPlayerMoneyUpdate";
        };

        return multiPlayerMoneyUpdate;
    })();

    game.positionStatus = (function() {

        /**
         * Properties of a positionStatus.
         * @memberof game
         * @interface IpositionStatus
         * @property {number|null} [position] positionStatus position
         * @property {number|null} [level] positionStatus level
         */

        /**
         * Constructs a new positionStatus.
         * @memberof game
         * @classdesc Represents a positionStatus.
         * @implements IpositionStatus
         * @constructor
         * @param {game.IpositionStatus=} [properties] Properties to set
         */
        function positionStatus(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * positionStatus position.
         * @member {number|null|undefined} position
         * @memberof game.positionStatus
         * @instance
         */
        positionStatus.prototype.position = null;

        /**
         * positionStatus level.
         * @member {number|null|undefined} level
         * @memberof game.positionStatus
         * @instance
         */
        positionStatus.prototype.level = null;

        // OneOf field names bound to virtual getters and setters
        let $oneOfFields;

        /**
         * positionStatus _position.
         * @member {"position"|undefined} _position
         * @memberof game.positionStatus
         * @instance
         */
        Object.defineProperty(positionStatus.prototype, "_position", {
            get: $util.oneOfGetter($oneOfFields = ["position"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * positionStatus _level.
         * @member {"level"|undefined} _level
         * @memberof game.positionStatus
         * @instance
         */
        Object.defineProperty(positionStatus.prototype, "_level", {
            get: $util.oneOfGetter($oneOfFields = ["level"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Creates a new positionStatus instance using the specified properties.
         * @function create
         * @memberof game.positionStatus
         * @static
         * @param {game.IpositionStatus=} [properties] Properties to set
         * @returns {game.positionStatus} positionStatus instance
         */
        positionStatus.create = function create(properties) {
            return new positionStatus(properties);
        };

        /**
         * Encodes the specified positionStatus message. Does not implicitly {@link game.positionStatus.verify|verify} messages.
         * @function encode
         * @memberof game.positionStatus
         * @static
         * @param {game.IpositionStatus} message positionStatus message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        positionStatus.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.position != null && Object.hasOwnProperty.call(message, "position"))
                writer.uint32(/* id 1, wireType 0 =*/8).int32(message.position);
            if (message.level != null && Object.hasOwnProperty.call(message, "level"))
                writer.uint32(/* id 2, wireType 0 =*/16).int32(message.level);
            return writer;
        };

        /**
         * Encodes the specified positionStatus message, length delimited. Does not implicitly {@link game.positionStatus.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.positionStatus
         * @static
         * @param {game.IpositionStatus} message positionStatus message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        positionStatus.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a positionStatus message from the specified reader or buffer.
         * @function decode
         * @memberof game.positionStatus
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.positionStatus} positionStatus
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        positionStatus.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.positionStatus();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.position = reader.int32();
                        break;
                    }
                case 2: {
                        message.level = reader.int32();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a positionStatus message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.positionStatus
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.positionStatus} positionStatus
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        positionStatus.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a positionStatus message.
         * @function verify
         * @memberof game.positionStatus
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        positionStatus.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            let properties = {};
            if (message.position != null && message.hasOwnProperty("position")) {
                properties._position = 1;
                if (!$util.isInteger(message.position))
                    return "position: integer expected";
            }
            if (message.level != null && message.hasOwnProperty("level")) {
                properties._level = 1;
                if (!$util.isInteger(message.level))
                    return "level: integer expected";
            }
            return null;
        };

        /**
         * Creates a positionStatus message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.positionStatus
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.positionStatus} positionStatus
         */
        positionStatus.fromObject = function fromObject(object) {
            if (object instanceof $root.game.positionStatus)
                return object;
            let message = new $root.game.positionStatus();
            if (object.position != null)
                message.position = object.position | 0;
            if (object.level != null)
                message.level = object.level | 0;
            return message;
        };

        /**
         * Creates a plain object from a positionStatus message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.positionStatus
         * @static
         * @param {game.positionStatus} message positionStatus
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        positionStatus.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (message.position != null && message.hasOwnProperty("position")) {
                object.position = message.position;
                if (options.oneofs)
                    object._position = "position";
            }
            if (message.level != null && message.hasOwnProperty("level")) {
                object.level = message.level;
                if (options.oneofs)
                    object._level = "level";
            }
            return object;
        };

        /**
         * Converts this positionStatus to JSON.
         * @function toJSON
         * @memberof game.positionStatus
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        positionStatus.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for positionStatus
         * @function getTypeUrl
         * @memberof game.positionStatus
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        positionStatus.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.positionStatus";
        };

        return positionStatus;
    })();

    game.level = (function() {

        /**
         * Properties of a level.
         * @memberof game
         * @interface Ilevel
         * @property {number|null} [position] level position
         * @property {string|null} [levelType] level levelType
         */

        /**
         * Constructs a new level.
         * @memberof game
         * @classdesc Represents a level.
         * @implements Ilevel
         * @constructor
         * @param {game.Ilevel=} [properties] Properties to set
         */
        function level(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * level position.
         * @member {number} position
         * @memberof game.level
         * @instance
         */
        level.prototype.position = 0;

        /**
         * level levelType.
         * @member {string} levelType
         * @memberof game.level
         * @instance
         */
        level.prototype.levelType = "";

        /**
         * Creates a new level instance using the specified properties.
         * @function create
         * @memberof game.level
         * @static
         * @param {game.Ilevel=} [properties] Properties to set
         * @returns {game.level} level instance
         */
        level.create = function create(properties) {
            return new level(properties);
        };

        /**
         * Encodes the specified level message. Does not implicitly {@link game.level.verify|verify} messages.
         * @function encode
         * @memberof game.level
         * @static
         * @param {game.Ilevel} message level message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        level.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.position != null && Object.hasOwnProperty.call(message, "position"))
                writer.uint32(/* id 1, wireType 0 =*/8).int32(message.position);
            if (message.levelType != null && Object.hasOwnProperty.call(message, "levelType"))
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.levelType);
            return writer;
        };

        /**
         * Encodes the specified level message, length delimited. Does not implicitly {@link game.level.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.level
         * @static
         * @param {game.Ilevel} message level message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        level.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a level message from the specified reader or buffer.
         * @function decode
         * @memberof game.level
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.level} level
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        level.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.level();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.position = reader.int32();
                        break;
                    }
                case 2: {
                        message.levelType = reader.string();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a level message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.level
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.level} level
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        level.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a level message.
         * @function verify
         * @memberof game.level
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        level.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.position != null && message.hasOwnProperty("position"))
                if (!$util.isInteger(message.position))
                    return "position: integer expected";
            if (message.levelType != null && message.hasOwnProperty("levelType"))
                if (!$util.isString(message.levelType))
                    return "levelType: string expected";
            return null;
        };

        /**
         * Creates a level message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.level
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.level} level
         */
        level.fromObject = function fromObject(object) {
            if (object instanceof $root.game.level)
                return object;
            let message = new $root.game.level();
            if (object.position != null)
                message.position = object.position | 0;
            if (object.levelType != null)
                message.levelType = String(object.levelType);
            return message;
        };

        /**
         * Creates a plain object from a level message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.level
         * @static
         * @param {game.level} message level
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        level.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.position = 0;
                object.levelType = "";
            }
            if (message.position != null && message.hasOwnProperty("position"))
                object.position = message.position;
            if (message.levelType != null && message.hasOwnProperty("levelType"))
                object.levelType = message.levelType;
            return object;
        };

        /**
         * Converts this level to JSON.
         * @function toJSON
         * @memberof game.level
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        level.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for level
         * @function getTypeUrl
         * @memberof game.level
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        level.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.level";
        };

        return level;
    })();

    game.CardDraw = (function() {

        /**
         * Properties of a CardDraw.
         * @memberof game
         * @interface ICardDraw
         * @property {string|null} [playerId] CardDraw playerId
         * @property {Array.<string>|null} [drawnCards] CardDraw drawnCards
         * @property {number|null} [noOfCards] CardDraw noOfCards
         * @property {boolean|null} [penalty] CardDraw penalty
         */

        /**
         * Constructs a new CardDraw.
         * @memberof game
         * @classdesc Represents a CardDraw.
         * @implements ICardDraw
         * @constructor
         * @param {game.ICardDraw=} [properties] Properties to set
         */
        function CardDraw(properties) {
            this.drawnCards = [];
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * CardDraw playerId.
         * @member {string} playerId
         * @memberof game.CardDraw
         * @instance
         */
        CardDraw.prototype.playerId = "";

        /**
         * CardDraw drawnCards.
         * @member {Array.<string>} drawnCards
         * @memberof game.CardDraw
         * @instance
         */
        CardDraw.prototype.drawnCards = $util.emptyArray;

        /**
         * CardDraw noOfCards.
         * @member {number} noOfCards
         * @memberof game.CardDraw
         * @instance
         */
        CardDraw.prototype.noOfCards = 0;

        /**
         * CardDraw penalty.
         * @member {boolean} penalty
         * @memberof game.CardDraw
         * @instance
         */
        CardDraw.prototype.penalty = false;

        /**
         * Creates a new CardDraw instance using the specified properties.
         * @function create
         * @memberof game.CardDraw
         * @static
         * @param {game.ICardDraw=} [properties] Properties to set
         * @returns {game.CardDraw} CardDraw instance
         */
        CardDraw.create = function create(properties) {
            return new CardDraw(properties);
        };

        /**
         * Encodes the specified CardDraw message. Does not implicitly {@link game.CardDraw.verify|verify} messages.
         * @function encode
         * @memberof game.CardDraw
         * @static
         * @param {game.ICardDraw} message CardDraw message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        CardDraw.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.playerId != null && Object.hasOwnProperty.call(message, "playerId"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.playerId);
            if (message.drawnCards != null && message.drawnCards.length)
                for (let i = 0; i < message.drawnCards.length; ++i)
                    writer.uint32(/* id 2, wireType 2 =*/18).string(message.drawnCards[i]);
            if (message.noOfCards != null && Object.hasOwnProperty.call(message, "noOfCards"))
                writer.uint32(/* id 3, wireType 0 =*/24).int32(message.noOfCards);
            if (message.penalty != null && Object.hasOwnProperty.call(message, "penalty"))
                writer.uint32(/* id 4, wireType 0 =*/32).bool(message.penalty);
            return writer;
        };

        /**
         * Encodes the specified CardDraw message, length delimited. Does not implicitly {@link game.CardDraw.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.CardDraw
         * @static
         * @param {game.ICardDraw} message CardDraw message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        CardDraw.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a CardDraw message from the specified reader or buffer.
         * @function decode
         * @memberof game.CardDraw
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.CardDraw} CardDraw
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        CardDraw.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.CardDraw();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.playerId = reader.string();
                        break;
                    }
                case 2: {
                        if (!(message.drawnCards && message.drawnCards.length))
                            message.drawnCards = [];
                        message.drawnCards.push(reader.string());
                        break;
                    }
                case 3: {
                        message.noOfCards = reader.int32();
                        break;
                    }
                case 4: {
                        message.penalty = reader.bool();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a CardDraw message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.CardDraw
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.CardDraw} CardDraw
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        CardDraw.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a CardDraw message.
         * @function verify
         * @memberof game.CardDraw
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        CardDraw.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.playerId != null && message.hasOwnProperty("playerId"))
                if (!$util.isString(message.playerId))
                    return "playerId: string expected";
            if (message.drawnCards != null && message.hasOwnProperty("drawnCards")) {
                if (!Array.isArray(message.drawnCards))
                    return "drawnCards: array expected";
                for (let i = 0; i < message.drawnCards.length; ++i)
                    if (!$util.isString(message.drawnCards[i]))
                        return "drawnCards: string[] expected";
            }
            if (message.noOfCards != null && message.hasOwnProperty("noOfCards"))
                if (!$util.isInteger(message.noOfCards))
                    return "noOfCards: integer expected";
            if (message.penalty != null && message.hasOwnProperty("penalty"))
                if (typeof message.penalty !== "boolean")
                    return "penalty: boolean expected";
            return null;
        };

        /**
         * Creates a CardDraw message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.CardDraw
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.CardDraw} CardDraw
         */
        CardDraw.fromObject = function fromObject(object) {
            if (object instanceof $root.game.CardDraw)
                return object;
            let message = new $root.game.CardDraw();
            if (object.playerId != null)
                message.playerId = String(object.playerId);
            if (object.drawnCards) {
                if (!Array.isArray(object.drawnCards))
                    throw TypeError(".game.CardDraw.drawnCards: array expected");
                message.drawnCards = [];
                for (let i = 0; i < object.drawnCards.length; ++i)
                    message.drawnCards[i] = String(object.drawnCards[i]);
            }
            if (object.noOfCards != null)
                message.noOfCards = object.noOfCards | 0;
            if (object.penalty != null)
                message.penalty = Boolean(object.penalty);
            return message;
        };

        /**
         * Creates a plain object from a CardDraw message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.CardDraw
         * @static
         * @param {game.CardDraw} message CardDraw
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        CardDraw.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.arrays || options.defaults)
                object.drawnCards = [];
            if (options.defaults) {
                object.playerId = "";
                object.noOfCards = 0;
                object.penalty = false;
            }
            if (message.playerId != null && message.hasOwnProperty("playerId"))
                object.playerId = message.playerId;
            if (message.drawnCards && message.drawnCards.length) {
                object.drawnCards = [];
                for (let j = 0; j < message.drawnCards.length; ++j)
                    object.drawnCards[j] = message.drawnCards[j];
            }
            if (message.noOfCards != null && message.hasOwnProperty("noOfCards"))
                object.noOfCards = message.noOfCards;
            if (message.penalty != null && message.hasOwnProperty("penalty"))
                object.penalty = message.penalty;
            return object;
        };

        /**
         * Converts this CardDraw to JSON.
         * @function toJSON
         * @memberof game.CardDraw
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        CardDraw.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for CardDraw
         * @function getTypeUrl
         * @memberof game.CardDraw
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        CardDraw.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.CardDraw";
        };

        return CardDraw;
    })();

    game.Uno = (function() {

        /**
         * Properties of an Uno.
         * @memberof game
         * @interface IUno
         * @property {string|null} [playerUid] Uno playerUid
         * @property {string|null} [playedCard] Uno playedCard
         * @property {string|null} [actionType] Uno actionType
         * @property {boolean|null} [rotationRequired] Uno rotationRequired
         * @property {string|null} [nextPlayer] Uno nextPlayer
         * @property {string|null} [currentColor] Uno currentColor
         * @property {game.ICardDraw|null} [cardDraw] Uno cardDraw
         * @property {number|null} [aggregate] Uno aggregate
         * @property {game.IWin|null} [unoWin] Uno unoWin
         * @property {string|null} [saidUnoPlayerUid] Uno saidUnoPlayerUid
         */

        /**
         * Constructs a new Uno.
         * @memberof game
         * @classdesc Represents an Uno.
         * @implements IUno
         * @constructor
         * @param {game.IUno=} [properties] Properties to set
         */
        function Uno(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * Uno playerUid.
         * @member {string} playerUid
         * @memberof game.Uno
         * @instance
         */
        Uno.prototype.playerUid = "";

        /**
         * Uno playedCard.
         * @member {string} playedCard
         * @memberof game.Uno
         * @instance
         */
        Uno.prototype.playedCard = "";

        /**
         * Uno actionType.
         * @member {string} actionType
         * @memberof game.Uno
         * @instance
         */
        Uno.prototype.actionType = "";

        /**
         * Uno rotationRequired.
         * @member {boolean|null|undefined} rotationRequired
         * @memberof game.Uno
         * @instance
         */
        Uno.prototype.rotationRequired = null;

        /**
         * Uno nextPlayer.
         * @member {string|null|undefined} nextPlayer
         * @memberof game.Uno
         * @instance
         */
        Uno.prototype.nextPlayer = null;

        /**
         * Uno currentColor.
         * @member {string|null|undefined} currentColor
         * @memberof game.Uno
         * @instance
         */
        Uno.prototype.currentColor = null;

        /**
         * Uno cardDraw.
         * @member {game.ICardDraw|null|undefined} cardDraw
         * @memberof game.Uno
         * @instance
         */
        Uno.prototype.cardDraw = null;

        /**
         * Uno aggregate.
         * @member {number|null|undefined} aggregate
         * @memberof game.Uno
         * @instance
         */
        Uno.prototype.aggregate = null;

        /**
         * Uno unoWin.
         * @member {game.IWin|null|undefined} unoWin
         * @memberof game.Uno
         * @instance
         */
        Uno.prototype.unoWin = null;

        /**
         * Uno saidUnoPlayerUid.
         * @member {string|null|undefined} saidUnoPlayerUid
         * @memberof game.Uno
         * @instance
         */
        Uno.prototype.saidUnoPlayerUid = null;

        // OneOf field names bound to virtual getters and setters
        let $oneOfFields;

        /**
         * Uno _rotationRequired.
         * @member {"rotationRequired"|undefined} _rotationRequired
         * @memberof game.Uno
         * @instance
         */
        Object.defineProperty(Uno.prototype, "_rotationRequired", {
            get: $util.oneOfGetter($oneOfFields = ["rotationRequired"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Uno _nextPlayer.
         * @member {"nextPlayer"|undefined} _nextPlayer
         * @memberof game.Uno
         * @instance
         */
        Object.defineProperty(Uno.prototype, "_nextPlayer", {
            get: $util.oneOfGetter($oneOfFields = ["nextPlayer"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Uno _currentColor.
         * @member {"currentColor"|undefined} _currentColor
         * @memberof game.Uno
         * @instance
         */
        Object.defineProperty(Uno.prototype, "_currentColor", {
            get: $util.oneOfGetter($oneOfFields = ["currentColor"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Uno _cardDraw.
         * @member {"cardDraw"|undefined} _cardDraw
         * @memberof game.Uno
         * @instance
         */
        Object.defineProperty(Uno.prototype, "_cardDraw", {
            get: $util.oneOfGetter($oneOfFields = ["cardDraw"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Uno _aggregate.
         * @member {"aggregate"|undefined} _aggregate
         * @memberof game.Uno
         * @instance
         */
        Object.defineProperty(Uno.prototype, "_aggregate", {
            get: $util.oneOfGetter($oneOfFields = ["aggregate"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Uno _saidUnoPlayerUid.
         * @member {"saidUnoPlayerUid"|undefined} _saidUnoPlayerUid
         * @memberof game.Uno
         * @instance
         */
        Object.defineProperty(Uno.prototype, "_saidUnoPlayerUid", {
            get: $util.oneOfGetter($oneOfFields = ["saidUnoPlayerUid"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Creates a new Uno instance using the specified properties.
         * @function create
         * @memberof game.Uno
         * @static
         * @param {game.IUno=} [properties] Properties to set
         * @returns {game.Uno} Uno instance
         */
        Uno.create = function create(properties) {
            return new Uno(properties);
        };

        /**
         * Encodes the specified Uno message. Does not implicitly {@link game.Uno.verify|verify} messages.
         * @function encode
         * @memberof game.Uno
         * @static
         * @param {game.IUno} message Uno message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Uno.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.playerUid != null && Object.hasOwnProperty.call(message, "playerUid"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.playerUid);
            if (message.playedCard != null && Object.hasOwnProperty.call(message, "playedCard"))
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.playedCard);
            if (message.actionType != null && Object.hasOwnProperty.call(message, "actionType"))
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.actionType);
            if (message.rotationRequired != null && Object.hasOwnProperty.call(message, "rotationRequired"))
                writer.uint32(/* id 4, wireType 0 =*/32).bool(message.rotationRequired);
            if (message.nextPlayer != null && Object.hasOwnProperty.call(message, "nextPlayer"))
                writer.uint32(/* id 5, wireType 2 =*/42).string(message.nextPlayer);
            if (message.currentColor != null && Object.hasOwnProperty.call(message, "currentColor"))
                writer.uint32(/* id 6, wireType 2 =*/50).string(message.currentColor);
            if (message.cardDraw != null && Object.hasOwnProperty.call(message, "cardDraw"))
                $root.game.CardDraw.encode(message.cardDraw, writer.uint32(/* id 7, wireType 2 =*/58).fork()).ldelim();
            if (message.aggregate != null && Object.hasOwnProperty.call(message, "aggregate"))
                writer.uint32(/* id 8, wireType 0 =*/64).int32(message.aggregate);
            if (message.unoWin != null && Object.hasOwnProperty.call(message, "unoWin"))
                $root.game.Win.encode(message.unoWin, writer.uint32(/* id 9, wireType 2 =*/74).fork()).ldelim();
            if (message.saidUnoPlayerUid != null && Object.hasOwnProperty.call(message, "saidUnoPlayerUid"))
                writer.uint32(/* id 10, wireType 2 =*/82).string(message.saidUnoPlayerUid);
            return writer;
        };

        /**
         * Encodes the specified Uno message, length delimited. Does not implicitly {@link game.Uno.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.Uno
         * @static
         * @param {game.IUno} message Uno message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Uno.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes an Uno message from the specified reader or buffer.
         * @function decode
         * @memberof game.Uno
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.Uno} Uno
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Uno.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.Uno();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.playerUid = reader.string();
                        break;
                    }
                case 2: {
                        message.playedCard = reader.string();
                        break;
                    }
                case 3: {
                        message.actionType = reader.string();
                        break;
                    }
                case 4: {
                        message.rotationRequired = reader.bool();
                        break;
                    }
                case 5: {
                        message.nextPlayer = reader.string();
                        break;
                    }
                case 6: {
                        message.currentColor = reader.string();
                        break;
                    }
                case 7: {
                        message.cardDraw = $root.game.CardDraw.decode(reader, reader.uint32());
                        break;
                    }
                case 8: {
                        message.aggregate = reader.int32();
                        break;
                    }
                case 9: {
                        message.unoWin = $root.game.Win.decode(reader, reader.uint32());
                        break;
                    }
                case 10: {
                        message.saidUnoPlayerUid = reader.string();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes an Uno message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.Uno
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.Uno} Uno
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Uno.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies an Uno message.
         * @function verify
         * @memberof game.Uno
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        Uno.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            let properties = {};
            if (message.playerUid != null && message.hasOwnProperty("playerUid"))
                if (!$util.isString(message.playerUid))
                    return "playerUid: string expected";
            if (message.playedCard != null && message.hasOwnProperty("playedCard"))
                if (!$util.isString(message.playedCard))
                    return "playedCard: string expected";
            if (message.actionType != null && message.hasOwnProperty("actionType"))
                if (!$util.isString(message.actionType))
                    return "actionType: string expected";
            if (message.rotationRequired != null && message.hasOwnProperty("rotationRequired")) {
                properties._rotationRequired = 1;
                if (typeof message.rotationRequired !== "boolean")
                    return "rotationRequired: boolean expected";
            }
            if (message.nextPlayer != null && message.hasOwnProperty("nextPlayer")) {
                properties._nextPlayer = 1;
                if (!$util.isString(message.nextPlayer))
                    return "nextPlayer: string expected";
            }
            if (message.currentColor != null && message.hasOwnProperty("currentColor")) {
                properties._currentColor = 1;
                if (!$util.isString(message.currentColor))
                    return "currentColor: string expected";
            }
            if (message.cardDraw != null && message.hasOwnProperty("cardDraw")) {
                properties._cardDraw = 1;
                {
                    let error = $root.game.CardDraw.verify(message.cardDraw);
                    if (error)
                        return "cardDraw." + error;
                }
            }
            if (message.aggregate != null && message.hasOwnProperty("aggregate")) {
                properties._aggregate = 1;
                if (!$util.isInteger(message.aggregate))
                    return "aggregate: integer expected";
            }
            if (message.unoWin != null && message.hasOwnProperty("unoWin")) {
                let error = $root.game.Win.verify(message.unoWin);
                if (error)
                    return "unoWin." + error;
            }
            if (message.saidUnoPlayerUid != null && message.hasOwnProperty("saidUnoPlayerUid")) {
                properties._saidUnoPlayerUid = 1;
                if (!$util.isString(message.saidUnoPlayerUid))
                    return "saidUnoPlayerUid: string expected";
            }
            return null;
        };

        /**
         * Creates an Uno message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.Uno
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.Uno} Uno
         */
        Uno.fromObject = function fromObject(object) {
            if (object instanceof $root.game.Uno)
                return object;
            let message = new $root.game.Uno();
            if (object.playerUid != null)
                message.playerUid = String(object.playerUid);
            if (object.playedCard != null)
                message.playedCard = String(object.playedCard);
            if (object.actionType != null)
                message.actionType = String(object.actionType);
            if (object.rotationRequired != null)
                message.rotationRequired = Boolean(object.rotationRequired);
            if (object.nextPlayer != null)
                message.nextPlayer = String(object.nextPlayer);
            if (object.currentColor != null)
                message.currentColor = String(object.currentColor);
            if (object.cardDraw != null) {
                if (typeof object.cardDraw !== "object")
                    throw TypeError(".game.Uno.cardDraw: object expected");
                message.cardDraw = $root.game.CardDraw.fromObject(object.cardDraw);
            }
            if (object.aggregate != null)
                message.aggregate = object.aggregate | 0;
            if (object.unoWin != null) {
                if (typeof object.unoWin !== "object")
                    throw TypeError(".game.Uno.unoWin: object expected");
                message.unoWin = $root.game.Win.fromObject(object.unoWin);
            }
            if (object.saidUnoPlayerUid != null)
                message.saidUnoPlayerUid = String(object.saidUnoPlayerUid);
            return message;
        };

        /**
         * Creates a plain object from an Uno message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.Uno
         * @static
         * @param {game.Uno} message Uno
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        Uno.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.playerUid = "";
                object.playedCard = "";
                object.actionType = "";
                object.unoWin = null;
            }
            if (message.playerUid != null && message.hasOwnProperty("playerUid"))
                object.playerUid = message.playerUid;
            if (message.playedCard != null && message.hasOwnProperty("playedCard"))
                object.playedCard = message.playedCard;
            if (message.actionType != null && message.hasOwnProperty("actionType"))
                object.actionType = message.actionType;
            if (message.rotationRequired != null && message.hasOwnProperty("rotationRequired")) {
                object.rotationRequired = message.rotationRequired;
                if (options.oneofs)
                    object._rotationRequired = "rotationRequired";
            }
            if (message.nextPlayer != null && message.hasOwnProperty("nextPlayer")) {
                object.nextPlayer = message.nextPlayer;
                if (options.oneofs)
                    object._nextPlayer = "nextPlayer";
            }
            if (message.currentColor != null && message.hasOwnProperty("currentColor")) {
                object.currentColor = message.currentColor;
                if (options.oneofs)
                    object._currentColor = "currentColor";
            }
            if (message.cardDraw != null && message.hasOwnProperty("cardDraw")) {
                object.cardDraw = $root.game.CardDraw.toObject(message.cardDraw, options);
                if (options.oneofs)
                    object._cardDraw = "cardDraw";
            }
            if (message.aggregate != null && message.hasOwnProperty("aggregate")) {
                object.aggregate = message.aggregate;
                if (options.oneofs)
                    object._aggregate = "aggregate";
            }
            if (message.unoWin != null && message.hasOwnProperty("unoWin"))
                object.unoWin = $root.game.Win.toObject(message.unoWin, options);
            if (message.saidUnoPlayerUid != null && message.hasOwnProperty("saidUnoPlayerUid")) {
                object.saidUnoPlayerUid = message.saidUnoPlayerUid;
                if (options.oneofs)
                    object._saidUnoPlayerUid = "saidUnoPlayerUid";
            }
            return object;
        };

        /**
         * Converts this Uno to JSON.
         * @function toJSON
         * @memberof game.Uno
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        Uno.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for Uno
         * @function getTypeUrl
         * @memberof game.Uno
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        Uno.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.Uno";
        };

        return Uno;
    })();

    game.UnoPlayer = (function() {

        /**
         * Properties of an UnoPlayer.
         * @memberof game
         * @interface IUnoPlayer
         * @property {string|null} [playerId] UnoPlayer playerId
         * @property {Array.<string>|null} [hand] UnoPlayer hand
         */

        /**
         * Constructs a new UnoPlayer.
         * @memberof game
         * @classdesc Represents an UnoPlayer.
         * @implements IUnoPlayer
         * @constructor
         * @param {game.IUnoPlayer=} [properties] Properties to set
         */
        function UnoPlayer(properties) {
            this.hand = [];
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * UnoPlayer playerId.
         * @member {string} playerId
         * @memberof game.UnoPlayer
         * @instance
         */
        UnoPlayer.prototype.playerId = "";

        /**
         * UnoPlayer hand.
         * @member {Array.<string>} hand
         * @memberof game.UnoPlayer
         * @instance
         */
        UnoPlayer.prototype.hand = $util.emptyArray;

        /**
         * Creates a new UnoPlayer instance using the specified properties.
         * @function create
         * @memberof game.UnoPlayer
         * @static
         * @param {game.IUnoPlayer=} [properties] Properties to set
         * @returns {game.UnoPlayer} UnoPlayer instance
         */
        UnoPlayer.create = function create(properties) {
            return new UnoPlayer(properties);
        };

        /**
         * Encodes the specified UnoPlayer message. Does not implicitly {@link game.UnoPlayer.verify|verify} messages.
         * @function encode
         * @memberof game.UnoPlayer
         * @static
         * @param {game.IUnoPlayer} message UnoPlayer message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        UnoPlayer.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.playerId != null && Object.hasOwnProperty.call(message, "playerId"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.playerId);
            if (message.hand != null && message.hand.length)
                for (let i = 0; i < message.hand.length; ++i)
                    writer.uint32(/* id 2, wireType 2 =*/18).string(message.hand[i]);
            return writer;
        };

        /**
         * Encodes the specified UnoPlayer message, length delimited. Does not implicitly {@link game.UnoPlayer.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.UnoPlayer
         * @static
         * @param {game.IUnoPlayer} message UnoPlayer message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        UnoPlayer.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes an UnoPlayer message from the specified reader or buffer.
         * @function decode
         * @memberof game.UnoPlayer
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.UnoPlayer} UnoPlayer
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        UnoPlayer.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.UnoPlayer();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.playerId = reader.string();
                        break;
                    }
                case 2: {
                        if (!(message.hand && message.hand.length))
                            message.hand = [];
                        message.hand.push(reader.string());
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes an UnoPlayer message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.UnoPlayer
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.UnoPlayer} UnoPlayer
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        UnoPlayer.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies an UnoPlayer message.
         * @function verify
         * @memberof game.UnoPlayer
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        UnoPlayer.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.playerId != null && message.hasOwnProperty("playerId"))
                if (!$util.isString(message.playerId))
                    return "playerId: string expected";
            if (message.hand != null && message.hasOwnProperty("hand")) {
                if (!Array.isArray(message.hand))
                    return "hand: array expected";
                for (let i = 0; i < message.hand.length; ++i)
                    if (!$util.isString(message.hand[i]))
                        return "hand: string[] expected";
            }
            return null;
        };

        /**
         * Creates an UnoPlayer message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.UnoPlayer
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.UnoPlayer} UnoPlayer
         */
        UnoPlayer.fromObject = function fromObject(object) {
            if (object instanceof $root.game.UnoPlayer)
                return object;
            let message = new $root.game.UnoPlayer();
            if (object.playerId != null)
                message.playerId = String(object.playerId);
            if (object.hand) {
                if (!Array.isArray(object.hand))
                    throw TypeError(".game.UnoPlayer.hand: array expected");
                message.hand = [];
                for (let i = 0; i < object.hand.length; ++i)
                    message.hand[i] = String(object.hand[i]);
            }
            return message;
        };

        /**
         * Creates a plain object from an UnoPlayer message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.UnoPlayer
         * @static
         * @param {game.UnoPlayer} message UnoPlayer
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        UnoPlayer.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.arrays || options.defaults)
                object.hand = [];
            if (options.defaults)
                object.playerId = "";
            if (message.playerId != null && message.hasOwnProperty("playerId"))
                object.playerId = message.playerId;
            if (message.hand && message.hand.length) {
                object.hand = [];
                for (let j = 0; j < message.hand.length; ++j)
                    object.hand[j] = message.hand[j];
            }
            return object;
        };

        /**
         * Converts this UnoPlayer to JSON.
         * @function toJSON
         * @memberof game.UnoPlayer
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        UnoPlayer.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for UnoPlayer
         * @function getTypeUrl
         * @memberof game.UnoPlayer
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        UnoPlayer.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.UnoPlayer";
        };

        return UnoPlayer;
    })();

    game.LudoToken = (function() {

        /**
         * Properties of a LudoToken.
         * @memberof game
         * @interface ILudoToken
         * @property {string|null} [tokenId] LudoToken tokenId
         * @property {number|null} [position] LudoToken position
         */

        /**
         * Constructs a new LudoToken.
         * @memberof game
         * @classdesc Represents a LudoToken.
         * @implements ILudoToken
         * @constructor
         * @param {game.ILudoToken=} [properties] Properties to set
         */
        function LudoToken(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * LudoToken tokenId.
         * @member {string} tokenId
         * @memberof game.LudoToken
         * @instance
         */
        LudoToken.prototype.tokenId = "";

        /**
         * LudoToken position.
         * @member {number|null|undefined} position
         * @memberof game.LudoToken
         * @instance
         */
        LudoToken.prototype.position = null;

        // OneOf field names bound to virtual getters and setters
        let $oneOfFields;

        /**
         * LudoToken _position.
         * @member {"position"|undefined} _position
         * @memberof game.LudoToken
         * @instance
         */
        Object.defineProperty(LudoToken.prototype, "_position", {
            get: $util.oneOfGetter($oneOfFields = ["position"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Creates a new LudoToken instance using the specified properties.
         * @function create
         * @memberof game.LudoToken
         * @static
         * @param {game.ILudoToken=} [properties] Properties to set
         * @returns {game.LudoToken} LudoToken instance
         */
        LudoToken.create = function create(properties) {
            return new LudoToken(properties);
        };

        /**
         * Encodes the specified LudoToken message. Does not implicitly {@link game.LudoToken.verify|verify} messages.
         * @function encode
         * @memberof game.LudoToken
         * @static
         * @param {game.ILudoToken} message LudoToken message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        LudoToken.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.tokenId != null && Object.hasOwnProperty.call(message, "tokenId"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.tokenId);
            if (message.position != null && Object.hasOwnProperty.call(message, "position"))
                writer.uint32(/* id 2, wireType 0 =*/16).int32(message.position);
            return writer;
        };

        /**
         * Encodes the specified LudoToken message, length delimited. Does not implicitly {@link game.LudoToken.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.LudoToken
         * @static
         * @param {game.ILudoToken} message LudoToken message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        LudoToken.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a LudoToken message from the specified reader or buffer.
         * @function decode
         * @memberof game.LudoToken
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.LudoToken} LudoToken
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        LudoToken.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.LudoToken();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.tokenId = reader.string();
                        break;
                    }
                case 2: {
                        message.position = reader.int32();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a LudoToken message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.LudoToken
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.LudoToken} LudoToken
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        LudoToken.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a LudoToken message.
         * @function verify
         * @memberof game.LudoToken
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        LudoToken.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            let properties = {};
            if (message.tokenId != null && message.hasOwnProperty("tokenId"))
                if (!$util.isString(message.tokenId))
                    return "tokenId: string expected";
            if (message.position != null && message.hasOwnProperty("position")) {
                properties._position = 1;
                if (!$util.isInteger(message.position))
                    return "position: integer expected";
            }
            return null;
        };

        /**
         * Creates a LudoToken message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.LudoToken
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.LudoToken} LudoToken
         */
        LudoToken.fromObject = function fromObject(object) {
            if (object instanceof $root.game.LudoToken)
                return object;
            let message = new $root.game.LudoToken();
            if (object.tokenId != null)
                message.tokenId = String(object.tokenId);
            if (object.position != null)
                message.position = object.position | 0;
            return message;
        };

        /**
         * Creates a plain object from a LudoToken message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.LudoToken
         * @static
         * @param {game.LudoToken} message LudoToken
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        LudoToken.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults)
                object.tokenId = "";
            if (message.tokenId != null && message.hasOwnProperty("tokenId"))
                object.tokenId = message.tokenId;
            if (message.position != null && message.hasOwnProperty("position")) {
                object.position = message.position;
                if (options.oneofs)
                    object._position = "position";
            }
            return object;
        };

        /**
         * Converts this LudoToken to JSON.
         * @function toJSON
         * @memberof game.LudoToken
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        LudoToken.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for LudoToken
         * @function getTypeUrl
         * @memberof game.LudoToken
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        LudoToken.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.LudoToken";
        };

        return LudoToken;
    })();

    game.LudoPlayer = (function() {

        /**
         * Properties of a LudoPlayer.
         * @memberof game
         * @interface ILudoPlayer
         * @property {string|null} [playerId] LudoPlayer playerId
         * @property {string|null} [color] LudoPlayer color
         */

        /**
         * Constructs a new LudoPlayer.
         * @memberof game
         * @classdesc Represents a LudoPlayer.
         * @implements ILudoPlayer
         * @constructor
         * @param {game.ILudoPlayer=} [properties] Properties to set
         */
        function LudoPlayer(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * LudoPlayer playerId.
         * @member {string} playerId
         * @memberof game.LudoPlayer
         * @instance
         */
        LudoPlayer.prototype.playerId = "";

        /**
         * LudoPlayer color.
         * @member {string} color
         * @memberof game.LudoPlayer
         * @instance
         */
        LudoPlayer.prototype.color = "";

        /**
         * Creates a new LudoPlayer instance using the specified properties.
         * @function create
         * @memberof game.LudoPlayer
         * @static
         * @param {game.ILudoPlayer=} [properties] Properties to set
         * @returns {game.LudoPlayer} LudoPlayer instance
         */
        LudoPlayer.create = function create(properties) {
            return new LudoPlayer(properties);
        };

        /**
         * Encodes the specified LudoPlayer message. Does not implicitly {@link game.LudoPlayer.verify|verify} messages.
         * @function encode
         * @memberof game.LudoPlayer
         * @static
         * @param {game.ILudoPlayer} message LudoPlayer message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        LudoPlayer.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.playerId != null && Object.hasOwnProperty.call(message, "playerId"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.playerId);
            if (message.color != null && Object.hasOwnProperty.call(message, "color"))
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.color);
            return writer;
        };

        /**
         * Encodes the specified LudoPlayer message, length delimited. Does not implicitly {@link game.LudoPlayer.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.LudoPlayer
         * @static
         * @param {game.ILudoPlayer} message LudoPlayer message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        LudoPlayer.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a LudoPlayer message from the specified reader or buffer.
         * @function decode
         * @memberof game.LudoPlayer
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.LudoPlayer} LudoPlayer
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        LudoPlayer.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.LudoPlayer();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.playerId = reader.string();
                        break;
                    }
                case 2: {
                        message.color = reader.string();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a LudoPlayer message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.LudoPlayer
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.LudoPlayer} LudoPlayer
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        LudoPlayer.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a LudoPlayer message.
         * @function verify
         * @memberof game.LudoPlayer
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        LudoPlayer.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.playerId != null && message.hasOwnProperty("playerId"))
                if (!$util.isString(message.playerId))
                    return "playerId: string expected";
            if (message.color != null && message.hasOwnProperty("color"))
                if (!$util.isString(message.color))
                    return "color: string expected";
            return null;
        };

        /**
         * Creates a LudoPlayer message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.LudoPlayer
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.LudoPlayer} LudoPlayer
         */
        LudoPlayer.fromObject = function fromObject(object) {
            if (object instanceof $root.game.LudoPlayer)
                return object;
            let message = new $root.game.LudoPlayer();
            if (object.playerId != null)
                message.playerId = String(object.playerId);
            if (object.color != null)
                message.color = String(object.color);
            return message;
        };

        /**
         * Creates a plain object from a LudoPlayer message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.LudoPlayer
         * @static
         * @param {game.LudoPlayer} message LudoPlayer
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        LudoPlayer.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.playerId = "";
                object.color = "";
            }
            if (message.playerId != null && message.hasOwnProperty("playerId"))
                object.playerId = message.playerId;
            if (message.color != null && message.hasOwnProperty("color"))
                object.color = message.color;
            return object;
        };

        /**
         * Converts this LudoPlayer to JSON.
         * @function toJSON
         * @memberof game.LudoPlayer
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        LudoPlayer.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for LudoPlayer
         * @function getTypeUrl
         * @memberof game.LudoPlayer
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        LudoPlayer.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.LudoPlayer";
        };

        return LudoPlayer;
    })();

    game.Ludo = (function() {

        /**
         * Properties of a Ludo.
         * @memberof game
         * @interface ILudo
         * @property {string|null} [actionType] Ludo actionType
         * @property {game.ILudoToken|null} [ludoToken] Ludo ludoToken
         * @property {string|null} [currentPlayer] Ludo currentPlayer
         * @property {number|null} [diceValue] Ludo diceValue
         * @property {Array.<string>|null} [killedTokens] Ludo killedTokens
         * @property {Array.<game.ILudoToken>|null} [multiToken] Ludo multiToken
         * @property {string|null} [currentStage] Ludo currentStage
         */

        /**
         * Constructs a new Ludo.
         * @memberof game
         * @classdesc Represents a Ludo.
         * @implements ILudo
         * @constructor
         * @param {game.ILudo=} [properties] Properties to set
         */
        function Ludo(properties) {
            this.killedTokens = [];
            this.multiToken = [];
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * Ludo actionType.
         * @member {string} actionType
         * @memberof game.Ludo
         * @instance
         */
        Ludo.prototype.actionType = "";

        /**
         * Ludo ludoToken.
         * @member {game.ILudoToken|null|undefined} ludoToken
         * @memberof game.Ludo
         * @instance
         */
        Ludo.prototype.ludoToken = null;

        /**
         * Ludo currentPlayer.
         * @member {string} currentPlayer
         * @memberof game.Ludo
         * @instance
         */
        Ludo.prototype.currentPlayer = "";

        /**
         * Ludo diceValue.
         * @member {number} diceValue
         * @memberof game.Ludo
         * @instance
         */
        Ludo.prototype.diceValue = 0;

        /**
         * Ludo killedTokens.
         * @member {Array.<string>} killedTokens
         * @memberof game.Ludo
         * @instance
         */
        Ludo.prototype.killedTokens = $util.emptyArray;

        /**
         * Ludo multiToken.
         * @member {Array.<game.ILudoToken>} multiToken
         * @memberof game.Ludo
         * @instance
         */
        Ludo.prototype.multiToken = $util.emptyArray;

        /**
         * Ludo currentStage.
         * @member {string} currentStage
         * @memberof game.Ludo
         * @instance
         */
        Ludo.prototype.currentStage = "";

        /**
         * Creates a new Ludo instance using the specified properties.
         * @function create
         * @memberof game.Ludo
         * @static
         * @param {game.ILudo=} [properties] Properties to set
         * @returns {game.Ludo} Ludo instance
         */
        Ludo.create = function create(properties) {
            return new Ludo(properties);
        };

        /**
         * Encodes the specified Ludo message. Does not implicitly {@link game.Ludo.verify|verify} messages.
         * @function encode
         * @memberof game.Ludo
         * @static
         * @param {game.ILudo} message Ludo message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Ludo.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.actionType != null && Object.hasOwnProperty.call(message, "actionType"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.actionType);
            if (message.ludoToken != null && Object.hasOwnProperty.call(message, "ludoToken"))
                $root.game.LudoToken.encode(message.ludoToken, writer.uint32(/* id 2, wireType 2 =*/18).fork()).ldelim();
            if (message.currentPlayer != null && Object.hasOwnProperty.call(message, "currentPlayer"))
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.currentPlayer);
            if (message.diceValue != null && Object.hasOwnProperty.call(message, "diceValue"))
                writer.uint32(/* id 4, wireType 0 =*/32).int32(message.diceValue);
            if (message.killedTokens != null && message.killedTokens.length)
                for (let i = 0; i < message.killedTokens.length; ++i)
                    writer.uint32(/* id 5, wireType 2 =*/42).string(message.killedTokens[i]);
            if (message.multiToken != null && message.multiToken.length)
                for (let i = 0; i < message.multiToken.length; ++i)
                    $root.game.LudoToken.encode(message.multiToken[i], writer.uint32(/* id 6, wireType 2 =*/50).fork()).ldelim();
            if (message.currentStage != null && Object.hasOwnProperty.call(message, "currentStage"))
                writer.uint32(/* id 7, wireType 2 =*/58).string(message.currentStage);
            return writer;
        };

        /**
         * Encodes the specified Ludo message, length delimited. Does not implicitly {@link game.Ludo.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.Ludo
         * @static
         * @param {game.ILudo} message Ludo message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Ludo.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a Ludo message from the specified reader or buffer.
         * @function decode
         * @memberof game.Ludo
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.Ludo} Ludo
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Ludo.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.Ludo();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.actionType = reader.string();
                        break;
                    }
                case 2: {
                        message.ludoToken = $root.game.LudoToken.decode(reader, reader.uint32());
                        break;
                    }
                case 3: {
                        message.currentPlayer = reader.string();
                        break;
                    }
                case 4: {
                        message.diceValue = reader.int32();
                        break;
                    }
                case 5: {
                        if (!(message.killedTokens && message.killedTokens.length))
                            message.killedTokens = [];
                        message.killedTokens.push(reader.string());
                        break;
                    }
                case 6: {
                        if (!(message.multiToken && message.multiToken.length))
                            message.multiToken = [];
                        message.multiToken.push($root.game.LudoToken.decode(reader, reader.uint32()));
                        break;
                    }
                case 7: {
                        message.currentStage = reader.string();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a Ludo message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.Ludo
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.Ludo} Ludo
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Ludo.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a Ludo message.
         * @function verify
         * @memberof game.Ludo
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        Ludo.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.actionType != null && message.hasOwnProperty("actionType"))
                if (!$util.isString(message.actionType))
                    return "actionType: string expected";
            if (message.ludoToken != null && message.hasOwnProperty("ludoToken")) {
                let error = $root.game.LudoToken.verify(message.ludoToken);
                if (error)
                    return "ludoToken." + error;
            }
            if (message.currentPlayer != null && message.hasOwnProperty("currentPlayer"))
                if (!$util.isString(message.currentPlayer))
                    return "currentPlayer: string expected";
            if (message.diceValue != null && message.hasOwnProperty("diceValue"))
                if (!$util.isInteger(message.diceValue))
                    return "diceValue: integer expected";
            if (message.killedTokens != null && message.hasOwnProperty("killedTokens")) {
                if (!Array.isArray(message.killedTokens))
                    return "killedTokens: array expected";
                for (let i = 0; i < message.killedTokens.length; ++i)
                    if (!$util.isString(message.killedTokens[i]))
                        return "killedTokens: string[] expected";
            }
            if (message.multiToken != null && message.hasOwnProperty("multiToken")) {
                if (!Array.isArray(message.multiToken))
                    return "multiToken: array expected";
                for (let i = 0; i < message.multiToken.length; ++i) {
                    let error = $root.game.LudoToken.verify(message.multiToken[i]);
                    if (error)
                        return "multiToken." + error;
                }
            }
            if (message.currentStage != null && message.hasOwnProperty("currentStage"))
                if (!$util.isString(message.currentStage))
                    return "currentStage: string expected";
            return null;
        };

        /**
         * Creates a Ludo message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.Ludo
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.Ludo} Ludo
         */
        Ludo.fromObject = function fromObject(object) {
            if (object instanceof $root.game.Ludo)
                return object;
            let message = new $root.game.Ludo();
            if (object.actionType != null)
                message.actionType = String(object.actionType);
            if (object.ludoToken != null) {
                if (typeof object.ludoToken !== "object")
                    throw TypeError(".game.Ludo.ludoToken: object expected");
                message.ludoToken = $root.game.LudoToken.fromObject(object.ludoToken);
            }
            if (object.currentPlayer != null)
                message.currentPlayer = String(object.currentPlayer);
            if (object.diceValue != null)
                message.diceValue = object.diceValue | 0;
            if (object.killedTokens) {
                if (!Array.isArray(object.killedTokens))
                    throw TypeError(".game.Ludo.killedTokens: array expected");
                message.killedTokens = [];
                for (let i = 0; i < object.killedTokens.length; ++i)
                    message.killedTokens[i] = String(object.killedTokens[i]);
            }
            if (object.multiToken) {
                if (!Array.isArray(object.multiToken))
                    throw TypeError(".game.Ludo.multiToken: array expected");
                message.multiToken = [];
                for (let i = 0; i < object.multiToken.length; ++i) {
                    if (typeof object.multiToken[i] !== "object")
                        throw TypeError(".game.Ludo.multiToken: object expected");
                    message.multiToken[i] = $root.game.LudoToken.fromObject(object.multiToken[i]);
                }
            }
            if (object.currentStage != null)
                message.currentStage = String(object.currentStage);
            return message;
        };

        /**
         * Creates a plain object from a Ludo message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.Ludo
         * @static
         * @param {game.Ludo} message Ludo
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        Ludo.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.arrays || options.defaults) {
                object.killedTokens = [];
                object.multiToken = [];
            }
            if (options.defaults) {
                object.actionType = "";
                object.ludoToken = null;
                object.currentPlayer = "";
                object.diceValue = 0;
                object.currentStage = "";
            }
            if (message.actionType != null && message.hasOwnProperty("actionType"))
                object.actionType = message.actionType;
            if (message.ludoToken != null && message.hasOwnProperty("ludoToken"))
                object.ludoToken = $root.game.LudoToken.toObject(message.ludoToken, options);
            if (message.currentPlayer != null && message.hasOwnProperty("currentPlayer"))
                object.currentPlayer = message.currentPlayer;
            if (message.diceValue != null && message.hasOwnProperty("diceValue"))
                object.diceValue = message.diceValue;
            if (message.killedTokens && message.killedTokens.length) {
                object.killedTokens = [];
                for (let j = 0; j < message.killedTokens.length; ++j)
                    object.killedTokens[j] = message.killedTokens[j];
            }
            if (message.multiToken && message.multiToken.length) {
                object.multiToken = [];
                for (let j = 0; j < message.multiToken.length; ++j)
                    object.multiToken[j] = $root.game.LudoToken.toObject(message.multiToken[j], options);
            }
            if (message.currentStage != null && message.hasOwnProperty("currentStage"))
                object.currentStage = message.currentStage;
            return object;
        };

        /**
         * Converts this Ludo to JSON.
         * @function toJSON
         * @memberof game.Ludo
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        Ludo.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for Ludo
         * @function getTypeUrl
         * @memberof game.Ludo
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        Ludo.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.Ludo";
        };

        return Ludo;
    })();

    game.FirstSixState = (function() {

        /**
         * Properties of a FirstSixState.
         * @memberof game
         * @interface IFirstSixState
         * @property {string|null} [playerId] FirstSixState playerId
         * @property {string|null} [color] FirstSixState color
         * @property {Array.<game.ILudoToken>|null} [tokens] FirstSixState tokens
         */

        /**
         * Constructs a new FirstSixState.
         * @memberof game
         * @classdesc Represents a FirstSixState.
         * @implements IFirstSixState
         * @constructor
         * @param {game.IFirstSixState=} [properties] Properties to set
         */
        function FirstSixState(properties) {
            this.tokens = [];
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * FirstSixState playerId.
         * @member {string} playerId
         * @memberof game.FirstSixState
         * @instance
         */
        FirstSixState.prototype.playerId = "";

        /**
         * FirstSixState color.
         * @member {string} color
         * @memberof game.FirstSixState
         * @instance
         */
        FirstSixState.prototype.color = "";

        /**
         * FirstSixState tokens.
         * @member {Array.<game.ILudoToken>} tokens
         * @memberof game.FirstSixState
         * @instance
         */
        FirstSixState.prototype.tokens = $util.emptyArray;

        /**
         * Creates a new FirstSixState instance using the specified properties.
         * @function create
         * @memberof game.FirstSixState
         * @static
         * @param {game.IFirstSixState=} [properties] Properties to set
         * @returns {game.FirstSixState} FirstSixState instance
         */
        FirstSixState.create = function create(properties) {
            return new FirstSixState(properties);
        };

        /**
         * Encodes the specified FirstSixState message. Does not implicitly {@link game.FirstSixState.verify|verify} messages.
         * @function encode
         * @memberof game.FirstSixState
         * @static
         * @param {game.IFirstSixState} message FirstSixState message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        FirstSixState.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.playerId != null && Object.hasOwnProperty.call(message, "playerId"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.playerId);
            if (message.color != null && Object.hasOwnProperty.call(message, "color"))
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.color);
            if (message.tokens != null && message.tokens.length)
                for (let i = 0; i < message.tokens.length; ++i)
                    $root.game.LudoToken.encode(message.tokens[i], writer.uint32(/* id 3, wireType 2 =*/26).fork()).ldelim();
            return writer;
        };

        /**
         * Encodes the specified FirstSixState message, length delimited. Does not implicitly {@link game.FirstSixState.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.FirstSixState
         * @static
         * @param {game.IFirstSixState} message FirstSixState message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        FirstSixState.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a FirstSixState message from the specified reader or buffer.
         * @function decode
         * @memberof game.FirstSixState
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.FirstSixState} FirstSixState
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        FirstSixState.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.FirstSixState();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.playerId = reader.string();
                        break;
                    }
                case 2: {
                        message.color = reader.string();
                        break;
                    }
                case 3: {
                        if (!(message.tokens && message.tokens.length))
                            message.tokens = [];
                        message.tokens.push($root.game.LudoToken.decode(reader, reader.uint32()));
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a FirstSixState message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.FirstSixState
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.FirstSixState} FirstSixState
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        FirstSixState.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a FirstSixState message.
         * @function verify
         * @memberof game.FirstSixState
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        FirstSixState.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.playerId != null && message.hasOwnProperty("playerId"))
                if (!$util.isString(message.playerId))
                    return "playerId: string expected";
            if (message.color != null && message.hasOwnProperty("color"))
                if (!$util.isString(message.color))
                    return "color: string expected";
            if (message.tokens != null && message.hasOwnProperty("tokens")) {
                if (!Array.isArray(message.tokens))
                    return "tokens: array expected";
                for (let i = 0; i < message.tokens.length; ++i) {
                    let error = $root.game.LudoToken.verify(message.tokens[i]);
                    if (error)
                        return "tokens." + error;
                }
            }
            return null;
        };

        /**
         * Creates a FirstSixState message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.FirstSixState
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.FirstSixState} FirstSixState
         */
        FirstSixState.fromObject = function fromObject(object) {
            if (object instanceof $root.game.FirstSixState)
                return object;
            let message = new $root.game.FirstSixState();
            if (object.playerId != null)
                message.playerId = String(object.playerId);
            if (object.color != null)
                message.color = String(object.color);
            if (object.tokens) {
                if (!Array.isArray(object.tokens))
                    throw TypeError(".game.FirstSixState.tokens: array expected");
                message.tokens = [];
                for (let i = 0; i < object.tokens.length; ++i) {
                    if (typeof object.tokens[i] !== "object")
                        throw TypeError(".game.FirstSixState.tokens: object expected");
                    message.tokens[i] = $root.game.LudoToken.fromObject(object.tokens[i]);
                }
            }
            return message;
        };

        /**
         * Creates a plain object from a FirstSixState message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.FirstSixState
         * @static
         * @param {game.FirstSixState} message FirstSixState
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        FirstSixState.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.arrays || options.defaults)
                object.tokens = [];
            if (options.defaults) {
                object.playerId = "";
                object.color = "";
            }
            if (message.playerId != null && message.hasOwnProperty("playerId"))
                object.playerId = message.playerId;
            if (message.color != null && message.hasOwnProperty("color"))
                object.color = message.color;
            if (message.tokens && message.tokens.length) {
                object.tokens = [];
                for (let j = 0; j < message.tokens.length; ++j)
                    object.tokens[j] = $root.game.LudoToken.toObject(message.tokens[j], options);
            }
            return object;
        };

        /**
         * Converts this FirstSixState to JSON.
         * @function toJSON
         * @memberof game.FirstSixState
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        FirstSixState.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for FirstSixState
         * @function getTypeUrl
         * @memberof game.FirstSixState
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        FirstSixState.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.FirstSixState";
        };

        return FirstSixState;
    })();

    game.DicePair = (function() {

        /**
         * Properties of a DicePair.
         * @memberof game
         * @interface IDicePair
         * @property {number|null} [dice1] DicePair dice1
         * @property {number|null} [dice2] DicePair dice2
         */

        /**
         * Constructs a new DicePair.
         * @memberof game
         * @classdesc Represents a DicePair.
         * @implements IDicePair
         * @constructor
         * @param {game.IDicePair=} [properties] Properties to set
         */
        function DicePair(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * DicePair dice1.
         * @member {number} dice1
         * @memberof game.DicePair
         * @instance
         */
        DicePair.prototype.dice1 = 0;

        /**
         * DicePair dice2.
         * @member {number} dice2
         * @memberof game.DicePair
         * @instance
         */
        DicePair.prototype.dice2 = 0;

        /**
         * Creates a new DicePair instance using the specified properties.
         * @function create
         * @memberof game.DicePair
         * @static
         * @param {game.IDicePair=} [properties] Properties to set
         * @returns {game.DicePair} DicePair instance
         */
        DicePair.create = function create(properties) {
            return new DicePair(properties);
        };

        /**
         * Encodes the specified DicePair message. Does not implicitly {@link game.DicePair.verify|verify} messages.
         * @function encode
         * @memberof game.DicePair
         * @static
         * @param {game.IDicePair} message DicePair message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        DicePair.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.dice1 != null && Object.hasOwnProperty.call(message, "dice1"))
                writer.uint32(/* id 1, wireType 0 =*/8).int32(message.dice1);
            if (message.dice2 != null && Object.hasOwnProperty.call(message, "dice2"))
                writer.uint32(/* id 2, wireType 0 =*/16).int32(message.dice2);
            return writer;
        };

        /**
         * Encodes the specified DicePair message, length delimited. Does not implicitly {@link game.DicePair.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.DicePair
         * @static
         * @param {game.IDicePair} message DicePair message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        DicePair.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a DicePair message from the specified reader or buffer.
         * @function decode
         * @memberof game.DicePair
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.DicePair} DicePair
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        DicePair.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.DicePair();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.dice1 = reader.int32();
                        break;
                    }
                case 2: {
                        message.dice2 = reader.int32();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a DicePair message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.DicePair
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.DicePair} DicePair
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        DicePair.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a DicePair message.
         * @function verify
         * @memberof game.DicePair
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        DicePair.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.dice1 != null && message.hasOwnProperty("dice1"))
                if (!$util.isInteger(message.dice1))
                    return "dice1: integer expected";
            if (message.dice2 != null && message.hasOwnProperty("dice2"))
                if (!$util.isInteger(message.dice2))
                    return "dice2: integer expected";
            return null;
        };

        /**
         * Creates a DicePair message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.DicePair
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.DicePair} DicePair
         */
        DicePair.fromObject = function fromObject(object) {
            if (object instanceof $root.game.DicePair)
                return object;
            let message = new $root.game.DicePair();
            if (object.dice1 != null)
                message.dice1 = object.dice1 | 0;
            if (object.dice2 != null)
                message.dice2 = object.dice2 | 0;
            return message;
        };

        /**
         * Creates a plain object from a DicePair message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.DicePair
         * @static
         * @param {game.DicePair} message DicePair
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        DicePair.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.dice1 = 0;
                object.dice2 = 0;
            }
            if (message.dice1 != null && message.hasOwnProperty("dice1"))
                object.dice1 = message.dice1;
            if (message.dice2 != null && message.hasOwnProperty("dice2"))
                object.dice2 = message.dice2;
            return object;
        };

        /**
         * Converts this DicePair to JSON.
         * @function toJSON
         * @memberof game.DicePair
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        DicePair.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for DicePair
         * @function getTypeUrl
         * @memberof game.DicePair
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        DicePair.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.DicePair";
        };

        return DicePair;
    })();

    game.AuctionStatus = (function() {

        /**
         * Properties of an AuctionStatus.
         * @memberof game
         * @interface IAuctionStatus
         * @property {boolean|null} [isActive] AuctionStatus isActive
         * @property {string|null} [currentBidPlayer] AuctionStatus currentBidPlayer
         * @property {number|null} [currentBid] AuctionStatus currentBid
         * @property {number|null} [bidPosition] AuctionStatus bidPosition
         */

        /**
         * Constructs a new AuctionStatus.
         * @memberof game
         * @classdesc Represents an AuctionStatus.
         * @implements IAuctionStatus
         * @constructor
         * @param {game.IAuctionStatus=} [properties] Properties to set
         */
        function AuctionStatus(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * AuctionStatus isActive.
         * @member {boolean} isActive
         * @memberof game.AuctionStatus
         * @instance
         */
        AuctionStatus.prototype.isActive = false;

        /**
         * AuctionStatus currentBidPlayer.
         * @member {string} currentBidPlayer
         * @memberof game.AuctionStatus
         * @instance
         */
        AuctionStatus.prototype.currentBidPlayer = "";

        /**
         * AuctionStatus currentBid.
         * @member {number} currentBid
         * @memberof game.AuctionStatus
         * @instance
         */
        AuctionStatus.prototype.currentBid = 0;

        /**
         * AuctionStatus bidPosition.
         * @member {number} bidPosition
         * @memberof game.AuctionStatus
         * @instance
         */
        AuctionStatus.prototype.bidPosition = 0;

        /**
         * Creates a new AuctionStatus instance using the specified properties.
         * @function create
         * @memberof game.AuctionStatus
         * @static
         * @param {game.IAuctionStatus=} [properties] Properties to set
         * @returns {game.AuctionStatus} AuctionStatus instance
         */
        AuctionStatus.create = function create(properties) {
            return new AuctionStatus(properties);
        };

        /**
         * Encodes the specified AuctionStatus message. Does not implicitly {@link game.AuctionStatus.verify|verify} messages.
         * @function encode
         * @memberof game.AuctionStatus
         * @static
         * @param {game.IAuctionStatus} message AuctionStatus message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        AuctionStatus.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.isActive != null && Object.hasOwnProperty.call(message, "isActive"))
                writer.uint32(/* id 1, wireType 0 =*/8).bool(message.isActive);
            if (message.currentBidPlayer != null && Object.hasOwnProperty.call(message, "currentBidPlayer"))
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.currentBidPlayer);
            if (message.currentBid != null && Object.hasOwnProperty.call(message, "currentBid"))
                writer.uint32(/* id 3, wireType 0 =*/24).int32(message.currentBid);
            if (message.bidPosition != null && Object.hasOwnProperty.call(message, "bidPosition"))
                writer.uint32(/* id 4, wireType 0 =*/32).int32(message.bidPosition);
            return writer;
        };

        /**
         * Encodes the specified AuctionStatus message, length delimited. Does not implicitly {@link game.AuctionStatus.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.AuctionStatus
         * @static
         * @param {game.IAuctionStatus} message AuctionStatus message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        AuctionStatus.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes an AuctionStatus message from the specified reader or buffer.
         * @function decode
         * @memberof game.AuctionStatus
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.AuctionStatus} AuctionStatus
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        AuctionStatus.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.AuctionStatus();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.isActive = reader.bool();
                        break;
                    }
                case 2: {
                        message.currentBidPlayer = reader.string();
                        break;
                    }
                case 3: {
                        message.currentBid = reader.int32();
                        break;
                    }
                case 4: {
                        message.bidPosition = reader.int32();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes an AuctionStatus message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.AuctionStatus
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.AuctionStatus} AuctionStatus
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        AuctionStatus.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies an AuctionStatus message.
         * @function verify
         * @memberof game.AuctionStatus
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        AuctionStatus.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.isActive != null && message.hasOwnProperty("isActive"))
                if (typeof message.isActive !== "boolean")
                    return "isActive: boolean expected";
            if (message.currentBidPlayer != null && message.hasOwnProperty("currentBidPlayer"))
                if (!$util.isString(message.currentBidPlayer))
                    return "currentBidPlayer: string expected";
            if (message.currentBid != null && message.hasOwnProperty("currentBid"))
                if (!$util.isInteger(message.currentBid))
                    return "currentBid: integer expected";
            if (message.bidPosition != null && message.hasOwnProperty("bidPosition"))
                if (!$util.isInteger(message.bidPosition))
                    return "bidPosition: integer expected";
            return null;
        };

        /**
         * Creates an AuctionStatus message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.AuctionStatus
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.AuctionStatus} AuctionStatus
         */
        AuctionStatus.fromObject = function fromObject(object) {
            if (object instanceof $root.game.AuctionStatus)
                return object;
            let message = new $root.game.AuctionStatus();
            if (object.isActive != null)
                message.isActive = Boolean(object.isActive);
            if (object.currentBidPlayer != null)
                message.currentBidPlayer = String(object.currentBidPlayer);
            if (object.currentBid != null)
                message.currentBid = object.currentBid | 0;
            if (object.bidPosition != null)
                message.bidPosition = object.bidPosition | 0;
            return message;
        };

        /**
         * Creates a plain object from an AuctionStatus message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.AuctionStatus
         * @static
         * @param {game.AuctionStatus} message AuctionStatus
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        AuctionStatus.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.isActive = false;
                object.currentBidPlayer = "";
                object.currentBid = 0;
                object.bidPosition = 0;
            }
            if (message.isActive != null && message.hasOwnProperty("isActive"))
                object.isActive = message.isActive;
            if (message.currentBidPlayer != null && message.hasOwnProperty("currentBidPlayer"))
                object.currentBidPlayer = message.currentBidPlayer;
            if (message.currentBid != null && message.hasOwnProperty("currentBid"))
                object.currentBid = message.currentBid;
            if (message.bidPosition != null && message.hasOwnProperty("bidPosition"))
                object.bidPosition = message.bidPosition;
            return object;
        };

        /**
         * Converts this AuctionStatus to JSON.
         * @function toJSON
         * @memberof game.AuctionStatus
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        AuctionStatus.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for AuctionStatus
         * @function getTypeUrl
         * @memberof game.AuctionStatus
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        AuctionStatus.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.AuctionStatus";
        };

        return AuctionStatus;
    })();

    game.jailAggregate = (function() {

        /**
         * Properties of a jailAggregate.
         * @memberof game
         * @interface IjailAggregate
         * @property {number|null} [aggregate] jailAggregate aggregate
         * @property {string|null} [playerUid] jailAggregate playerUid
         */

        /**
         * Constructs a new jailAggregate.
         * @memberof game
         * @classdesc Represents a jailAggregate.
         * @implements IjailAggregate
         * @constructor
         * @param {game.IjailAggregate=} [properties] Properties to set
         */
        function jailAggregate(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * jailAggregate aggregate.
         * @member {number} aggregate
         * @memberof game.jailAggregate
         * @instance
         */
        jailAggregate.prototype.aggregate = 0;

        /**
         * jailAggregate playerUid.
         * @member {string} playerUid
         * @memberof game.jailAggregate
         * @instance
         */
        jailAggregate.prototype.playerUid = "";

        /**
         * Creates a new jailAggregate instance using the specified properties.
         * @function create
         * @memberof game.jailAggregate
         * @static
         * @param {game.IjailAggregate=} [properties] Properties to set
         * @returns {game.jailAggregate} jailAggregate instance
         */
        jailAggregate.create = function create(properties) {
            return new jailAggregate(properties);
        };

        /**
         * Encodes the specified jailAggregate message. Does not implicitly {@link game.jailAggregate.verify|verify} messages.
         * @function encode
         * @memberof game.jailAggregate
         * @static
         * @param {game.IjailAggregate} message jailAggregate message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        jailAggregate.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.aggregate != null && Object.hasOwnProperty.call(message, "aggregate"))
                writer.uint32(/* id 1, wireType 0 =*/8).int32(message.aggregate);
            if (message.playerUid != null && Object.hasOwnProperty.call(message, "playerUid"))
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.playerUid);
            return writer;
        };

        /**
         * Encodes the specified jailAggregate message, length delimited. Does not implicitly {@link game.jailAggregate.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.jailAggregate
         * @static
         * @param {game.IjailAggregate} message jailAggregate message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        jailAggregate.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a jailAggregate message from the specified reader or buffer.
         * @function decode
         * @memberof game.jailAggregate
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.jailAggregate} jailAggregate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        jailAggregate.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.jailAggregate();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.aggregate = reader.int32();
                        break;
                    }
                case 2: {
                        message.playerUid = reader.string();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a jailAggregate message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.jailAggregate
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.jailAggregate} jailAggregate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        jailAggregate.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a jailAggregate message.
         * @function verify
         * @memberof game.jailAggregate
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        jailAggregate.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.aggregate != null && message.hasOwnProperty("aggregate"))
                if (!$util.isInteger(message.aggregate))
                    return "aggregate: integer expected";
            if (message.playerUid != null && message.hasOwnProperty("playerUid"))
                if (!$util.isString(message.playerUid))
                    return "playerUid: string expected";
            return null;
        };

        /**
         * Creates a jailAggregate message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.jailAggregate
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.jailAggregate} jailAggregate
         */
        jailAggregate.fromObject = function fromObject(object) {
            if (object instanceof $root.game.jailAggregate)
                return object;
            let message = new $root.game.jailAggregate();
            if (object.aggregate != null)
                message.aggregate = object.aggregate | 0;
            if (object.playerUid != null)
                message.playerUid = String(object.playerUid);
            return message;
        };

        /**
         * Creates a plain object from a jailAggregate message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.jailAggregate
         * @static
         * @param {game.jailAggregate} message jailAggregate
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        jailAggregate.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.aggregate = 0;
                object.playerUid = "";
            }
            if (message.aggregate != null && message.hasOwnProperty("aggregate"))
                object.aggregate = message.aggregate;
            if (message.playerUid != null && message.hasOwnProperty("playerUid"))
                object.playerUid = message.playerUid;
            return object;
        };

        /**
         * Converts this jailAggregate to JSON.
         * @function toJSON
         * @memberof game.jailAggregate
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        jailAggregate.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for jailAggregate
         * @function getTypeUrl
         * @memberof game.jailAggregate
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        jailAggregate.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.jailAggregate";
        };

        return jailAggregate;
    })();

    game.GameInfo = (function() {

        /**
         * Properties of a GameInfo.
         * @memberof game
         * @interface IGameInfo
         * @property {string|null} [gameId] GameInfo gameId
         * @property {string|null} [host] GameInfo host
         * @property {Array.<game.IPlayer>|null} [players] GameInfo players
         * @property {number|null} [maxPlayers] GameInfo maxPlayers
         * @property {game.IPlayer|null} [joinedPlayer] GameInfo joinedPlayer
         * @property {string|null} [messageType] GameInfo messageType
         * @property {boolean|null} [didStart] GameInfo didStart
         * @property {string|null} [gameType] GameInfo gameType
         * @property {boolean|null} [shufflePlayers] GameInfo shufflePlayers
         * @property {boolean|null} [didEnd] GameInfo didEnd
         * @property {number|null} [currentRound] GameInfo currentRound
         * @property {number|null} [totalRounds] GameInfo totalRounds
         * @property {string|null} [currentPlayer] GameInfo currentPlayer
         * @property {boolean|null} [holidayCash] GameInfo holidayCash
         * @property {boolean|null} [mortgage] GameInfo mortgage
         * @property {number|null} [money] GameInfo money
         * @property {string|null} [currentStage] GameInfo currentStage
         * @property {Array.<game.Itrade>|null} [trades] GameInfo trades
         * @property {Array.<game.IpositionStatus>|null} [positionStatus] GameInfo positionStatus
         * @property {number|null} [handSize] GameInfo handSize
         * @property {string|null} [disconnectedPlayer] GameInfo disconnectedPlayer
         * @property {number|null} [remainingPlayers] GameInfo remainingPlayers
         * @property {string|null} [dice] GameInfo dice
         * @property {Array.<game.IUnoPlayer>|null} [unoPlayers] GameInfo unoPlayers
         * @property {string|null} [topCard] GameInfo topCard
         * @property {Array.<string>|null} [drawPile] GameInfo drawPile
         * @property {Array.<string>|null} [skippedPlayers] GameInfo skippedPlayers
         * @property {number|null} [plusAggregate] GameInfo plusAggregate
         * @property {string|null} [currentColor] GameInfo currentColor
         * @property {boolean|null} [clockWise] GameInfo clockWise
         * @property {string|null} [lastPlayedPlayer] GameInfo lastPlayedPlayer
         * @property {Array.<string>|null} [saidUnoPlayers] GameInfo saidUnoPlayers
         * @property {string|null} [lastDrawnPlayer] GameInfo lastDrawnPlayer
         * @property {Array.<game.ILudoPlayer>|null} [ludoPlayers] GameInfo ludoPlayers
         * @property {Array.<game.ILudoToken>|null} [ludoTokens] GameInfo ludoTokens
         * @property {number|null} [diceValue] GameInfo diceValue
         * @property {number|null} [sixAggregate] GameInfo sixAggregate
         * @property {number|null} [turnAggregate] GameInfo turnAggregate
         * @property {game.IFirstSixState|null} [firstSixState] GameInfo firstSixState
         * @property {number|null} [rollCount] GameInfo rollCount
         * @property {number|null} [moveCount] GameInfo moveCount
         * @property {string|null} [lastMovedPlayer] GameInfo lastMovedPlayer
         * @property {string|null} [monopolyBoardTheme] GameInfo monopolyBoardTheme
         * @property {game.IDicePair|null} [dicePair] GameInfo dicePair
         * @property {number|null} [doubleAggregate] GameInfo doubleAggregate
         * @property {Array.<string>|null} [vacationPlayers] GameInfo vacationPlayers
         * @property {game.IAuctionStatus|null} [auctionStatus] GameInfo auctionStatus
         * @property {number|null} [totalCards] GameInfo totalCards
         * @property {number|null} [vacationPosition] GameInfo vacationPosition
         * @property {number|null} [jailPosition] GameInfo jailPosition
         * @property {Array.<game.IjailAggregate>|null} [jailAggregate] GameInfo jailAggregate
         * @property {Array.<string>|null} [jailedPlayers] GameInfo jailedPlayers
         * @property {string|null} [reconnectedPlayer] GameInfo reconnectedPlayer
         * @property {boolean|null} [didWin] GameInfo didWin
         * @property {Array.<string>|null} [winnerList] GameInfo winnerList
         * @property {boolean|null} [showColorGrid] GameInfo showColorGrid
         * @property {boolean|null} [isPrivate] GameInfo isPrivate
         * @property {boolean|null} [isBotMode] GameInfo isBotMode
         * @property {string|null} [theme] GameInfo theme
         * @property {boolean|null} [auction] GameInfo auction
         * @property {boolean|null} [evenBuild] GameInfo evenBuild
         * @property {Array.<game.Itrade>|null} [rejectedTrades] GameInfo rejectedTrades
         */

        /**
         * Constructs a new GameInfo.
         * @memberof game
         * @classdesc Represents a GameInfo.
         * @implements IGameInfo
         * @constructor
         * @param {game.IGameInfo=} [properties] Properties to set
         */
        function GameInfo(properties) {
            this.players = [];
            this.trades = [];
            this.positionStatus = [];
            this.unoPlayers = [];
            this.drawPile = [];
            this.skippedPlayers = [];
            this.saidUnoPlayers = [];
            this.ludoPlayers = [];
            this.ludoTokens = [];
            this.vacationPlayers = [];
            this.jailAggregate = [];
            this.jailedPlayers = [];
            this.winnerList = [];
            this.rejectedTrades = [];
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * GameInfo gameId.
         * @member {string} gameId
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.gameId = "";

        /**
         * GameInfo host.
         * @member {string} host
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.host = "";

        /**
         * GameInfo players.
         * @member {Array.<game.IPlayer>} players
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.players = $util.emptyArray;

        /**
         * GameInfo maxPlayers.
         * @member {number} maxPlayers
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.maxPlayers = 0;

        /**
         * GameInfo joinedPlayer.
         * @member {game.IPlayer|null|undefined} joinedPlayer
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.joinedPlayer = null;

        /**
         * GameInfo messageType.
         * @member {string} messageType
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.messageType = "";

        /**
         * GameInfo didStart.
         * @member {boolean} didStart
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.didStart = false;

        /**
         * GameInfo gameType.
         * @member {string} gameType
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.gameType = "";

        /**
         * GameInfo shufflePlayers.
         * @member {boolean} shufflePlayers
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.shufflePlayers = false;

        /**
         * GameInfo didEnd.
         * @member {boolean} didEnd
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.didEnd = false;

        /**
         * GameInfo currentRound.
         * @member {number|null|undefined} currentRound
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.currentRound = null;

        /**
         * GameInfo totalRounds.
         * @member {number|null|undefined} totalRounds
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.totalRounds = null;

        /**
         * GameInfo currentPlayer.
         * @member {string|null|undefined} currentPlayer
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.currentPlayer = null;

        /**
         * GameInfo holidayCash.
         * @member {boolean|null|undefined} holidayCash
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.holidayCash = null;

        /**
         * GameInfo mortgage.
         * @member {boolean|null|undefined} mortgage
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.mortgage = null;

        /**
         * GameInfo money.
         * @member {number|null|undefined} money
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.money = null;

        /**
         * GameInfo currentStage.
         * @member {string} currentStage
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.currentStage = "";

        /**
         * GameInfo trades.
         * @member {Array.<game.Itrade>} trades
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.trades = $util.emptyArray;

        /**
         * GameInfo positionStatus.
         * @member {Array.<game.IpositionStatus>} positionStatus
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.positionStatus = $util.emptyArray;

        /**
         * GameInfo handSize.
         * @member {number|null|undefined} handSize
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.handSize = null;

        /**
         * GameInfo disconnectedPlayer.
         * @member {string} disconnectedPlayer
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.disconnectedPlayer = "";

        /**
         * GameInfo remainingPlayers.
         * @member {number|null|undefined} remainingPlayers
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.remainingPlayers = null;

        /**
         * GameInfo dice.
         * @member {string|null|undefined} dice
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.dice = null;

        /**
         * GameInfo unoPlayers.
         * @member {Array.<game.IUnoPlayer>} unoPlayers
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.unoPlayers = $util.emptyArray;

        /**
         * GameInfo topCard.
         * @member {string} topCard
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.topCard = "";

        /**
         * GameInfo drawPile.
         * @member {Array.<string>} drawPile
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.drawPile = $util.emptyArray;

        /**
         * GameInfo skippedPlayers.
         * @member {Array.<string>} skippedPlayers
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.skippedPlayers = $util.emptyArray;

        /**
         * GameInfo plusAggregate.
         * @member {number} plusAggregate
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.plusAggregate = 0;

        /**
         * GameInfo currentColor.
         * @member {string|null|undefined} currentColor
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.currentColor = null;

        /**
         * GameInfo clockWise.
         * @member {boolean|null|undefined} clockWise
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.clockWise = null;

        /**
         * GameInfo lastPlayedPlayer.
         * @member {string|null|undefined} lastPlayedPlayer
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.lastPlayedPlayer = null;

        /**
         * GameInfo saidUnoPlayers.
         * @member {Array.<string>} saidUnoPlayers
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.saidUnoPlayers = $util.emptyArray;

        /**
         * GameInfo lastDrawnPlayer.
         * @member {string|null|undefined} lastDrawnPlayer
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.lastDrawnPlayer = null;

        /**
         * GameInfo ludoPlayers.
         * @member {Array.<game.ILudoPlayer>} ludoPlayers
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.ludoPlayers = $util.emptyArray;

        /**
         * GameInfo ludoTokens.
         * @member {Array.<game.ILudoToken>} ludoTokens
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.ludoTokens = $util.emptyArray;

        /**
         * GameInfo diceValue.
         * @member {number} diceValue
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.diceValue = 0;

        /**
         * GameInfo sixAggregate.
         * @member {number|null|undefined} sixAggregate
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.sixAggregate = null;

        /**
         * GameInfo turnAggregate.
         * @member {number|null|undefined} turnAggregate
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.turnAggregate = null;

        /**
         * GameInfo firstSixState.
         * @member {game.IFirstSixState|null|undefined} firstSixState
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.firstSixState = null;

        /**
         * GameInfo rollCount.
         * @member {number|null|undefined} rollCount
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.rollCount = null;

        /**
         * GameInfo moveCount.
         * @member {number|null|undefined} moveCount
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.moveCount = null;

        /**
         * GameInfo lastMovedPlayer.
         * @member {string} lastMovedPlayer
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.lastMovedPlayer = "";

        /**
         * GameInfo monopolyBoardTheme.
         * @member {string} monopolyBoardTheme
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.monopolyBoardTheme = "";

        /**
         * GameInfo dicePair.
         * @member {game.IDicePair|null|undefined} dicePair
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.dicePair = null;

        /**
         * GameInfo doubleAggregate.
         * @member {number} doubleAggregate
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.doubleAggregate = 0;

        /**
         * GameInfo vacationPlayers.
         * @member {Array.<string>} vacationPlayers
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.vacationPlayers = $util.emptyArray;

        /**
         * GameInfo auctionStatus.
         * @member {game.IAuctionStatus|null|undefined} auctionStatus
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.auctionStatus = null;

        /**
         * GameInfo totalCards.
         * @member {number} totalCards
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.totalCards = 0;

        /**
         * GameInfo vacationPosition.
         * @member {number} vacationPosition
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.vacationPosition = 0;

        /**
         * GameInfo jailPosition.
         * @member {number} jailPosition
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.jailPosition = 0;

        /**
         * GameInfo jailAggregate.
         * @member {Array.<game.IjailAggregate>} jailAggregate
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.jailAggregate = $util.emptyArray;

        /**
         * GameInfo jailedPlayers.
         * @member {Array.<string>} jailedPlayers
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.jailedPlayers = $util.emptyArray;

        /**
         * GameInfo reconnectedPlayer.
         * @member {string} reconnectedPlayer
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.reconnectedPlayer = "";

        /**
         * GameInfo didWin.
         * @member {boolean} didWin
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.didWin = false;

        /**
         * GameInfo winnerList.
         * @member {Array.<string>} winnerList
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.winnerList = $util.emptyArray;

        /**
         * GameInfo showColorGrid.
         * @member {boolean} showColorGrid
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.showColorGrid = false;

        /**
         * GameInfo isPrivate.
         * @member {boolean} isPrivate
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.isPrivate = false;

        /**
         * GameInfo isBotMode.
         * @member {boolean} isBotMode
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.isBotMode = false;

        /**
         * GameInfo theme.
         * @member {string} theme
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.theme = "";

        /**
         * GameInfo auction.
         * @member {boolean|null|undefined} auction
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.auction = null;

        /**
         * GameInfo evenBuild.
         * @member {boolean|null|undefined} evenBuild
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.evenBuild = null;

        /**
         * GameInfo rejectedTrades.
         * @member {Array.<game.Itrade>} rejectedTrades
         * @memberof game.GameInfo
         * @instance
         */
        GameInfo.prototype.rejectedTrades = $util.emptyArray;

        // OneOf field names bound to virtual getters and setters
        let $oneOfFields;

        /**
         * GameInfo _currentRound.
         * @member {"currentRound"|undefined} _currentRound
         * @memberof game.GameInfo
         * @instance
         */
        Object.defineProperty(GameInfo.prototype, "_currentRound", {
            get: $util.oneOfGetter($oneOfFields = ["currentRound"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * GameInfo _totalRounds.
         * @member {"totalRounds"|undefined} _totalRounds
         * @memberof game.GameInfo
         * @instance
         */
        Object.defineProperty(GameInfo.prototype, "_totalRounds", {
            get: $util.oneOfGetter($oneOfFields = ["totalRounds"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * GameInfo _currentPlayer.
         * @member {"currentPlayer"|undefined} _currentPlayer
         * @memberof game.GameInfo
         * @instance
         */
        Object.defineProperty(GameInfo.prototype, "_currentPlayer", {
            get: $util.oneOfGetter($oneOfFields = ["currentPlayer"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * GameInfo _holidayCash.
         * @member {"holidayCash"|undefined} _holidayCash
         * @memberof game.GameInfo
         * @instance
         */
        Object.defineProperty(GameInfo.prototype, "_holidayCash", {
            get: $util.oneOfGetter($oneOfFields = ["holidayCash"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * GameInfo _mortgage.
         * @member {"mortgage"|undefined} _mortgage
         * @memberof game.GameInfo
         * @instance
         */
        Object.defineProperty(GameInfo.prototype, "_mortgage", {
            get: $util.oneOfGetter($oneOfFields = ["mortgage"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * GameInfo _money.
         * @member {"money"|undefined} _money
         * @memberof game.GameInfo
         * @instance
         */
        Object.defineProperty(GameInfo.prototype, "_money", {
            get: $util.oneOfGetter($oneOfFields = ["money"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * GameInfo _handSize.
         * @member {"handSize"|undefined} _handSize
         * @memberof game.GameInfo
         * @instance
         */
        Object.defineProperty(GameInfo.prototype, "_handSize", {
            get: $util.oneOfGetter($oneOfFields = ["handSize"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * GameInfo _remainingPlayers.
         * @member {"remainingPlayers"|undefined} _remainingPlayers
         * @memberof game.GameInfo
         * @instance
         */
        Object.defineProperty(GameInfo.prototype, "_remainingPlayers", {
            get: $util.oneOfGetter($oneOfFields = ["remainingPlayers"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * GameInfo _dice.
         * @member {"dice"|undefined} _dice
         * @memberof game.GameInfo
         * @instance
         */
        Object.defineProperty(GameInfo.prototype, "_dice", {
            get: $util.oneOfGetter($oneOfFields = ["dice"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * GameInfo _currentColor.
         * @member {"currentColor"|undefined} _currentColor
         * @memberof game.GameInfo
         * @instance
         */
        Object.defineProperty(GameInfo.prototype, "_currentColor", {
            get: $util.oneOfGetter($oneOfFields = ["currentColor"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * GameInfo _clockWise.
         * @member {"clockWise"|undefined} _clockWise
         * @memberof game.GameInfo
         * @instance
         */
        Object.defineProperty(GameInfo.prototype, "_clockWise", {
            get: $util.oneOfGetter($oneOfFields = ["clockWise"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * GameInfo _lastPlayedPlayer.
         * @member {"lastPlayedPlayer"|undefined} _lastPlayedPlayer
         * @memberof game.GameInfo
         * @instance
         */
        Object.defineProperty(GameInfo.prototype, "_lastPlayedPlayer", {
            get: $util.oneOfGetter($oneOfFields = ["lastPlayedPlayer"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * GameInfo _lastDrawnPlayer.
         * @member {"lastDrawnPlayer"|undefined} _lastDrawnPlayer
         * @memberof game.GameInfo
         * @instance
         */
        Object.defineProperty(GameInfo.prototype, "_lastDrawnPlayer", {
            get: $util.oneOfGetter($oneOfFields = ["lastDrawnPlayer"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * GameInfo _sixAggregate.
         * @member {"sixAggregate"|undefined} _sixAggregate
         * @memberof game.GameInfo
         * @instance
         */
        Object.defineProperty(GameInfo.prototype, "_sixAggregate", {
            get: $util.oneOfGetter($oneOfFields = ["sixAggregate"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * GameInfo _turnAggregate.
         * @member {"turnAggregate"|undefined} _turnAggregate
         * @memberof game.GameInfo
         * @instance
         */
        Object.defineProperty(GameInfo.prototype, "_turnAggregate", {
            get: $util.oneOfGetter($oneOfFields = ["turnAggregate"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * GameInfo _rollCount.
         * @member {"rollCount"|undefined} _rollCount
         * @memberof game.GameInfo
         * @instance
         */
        Object.defineProperty(GameInfo.prototype, "_rollCount", {
            get: $util.oneOfGetter($oneOfFields = ["rollCount"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * GameInfo _moveCount.
         * @member {"moveCount"|undefined} _moveCount
         * @memberof game.GameInfo
         * @instance
         */
        Object.defineProperty(GameInfo.prototype, "_moveCount", {
            get: $util.oneOfGetter($oneOfFields = ["moveCount"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * GameInfo _auctionStatus.
         * @member {"auctionStatus"|undefined} _auctionStatus
         * @memberof game.GameInfo
         * @instance
         */
        Object.defineProperty(GameInfo.prototype, "_auctionStatus", {
            get: $util.oneOfGetter($oneOfFields = ["auctionStatus"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * GameInfo _auction.
         * @member {"auction"|undefined} _auction
         * @memberof game.GameInfo
         * @instance
         */
        Object.defineProperty(GameInfo.prototype, "_auction", {
            get: $util.oneOfGetter($oneOfFields = ["auction"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * GameInfo _evenBuild.
         * @member {"evenBuild"|undefined} _evenBuild
         * @memberof game.GameInfo
         * @instance
         */
        Object.defineProperty(GameInfo.prototype, "_evenBuild", {
            get: $util.oneOfGetter($oneOfFields = ["evenBuild"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Creates a new GameInfo instance using the specified properties.
         * @function create
         * @memberof game.GameInfo
         * @static
         * @param {game.IGameInfo=} [properties] Properties to set
         * @returns {game.GameInfo} GameInfo instance
         */
        GameInfo.create = function create(properties) {
            return new GameInfo(properties);
        };

        /**
         * Encodes the specified GameInfo message. Does not implicitly {@link game.GameInfo.verify|verify} messages.
         * @function encode
         * @memberof game.GameInfo
         * @static
         * @param {game.IGameInfo} message GameInfo message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GameInfo.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.gameId != null && Object.hasOwnProperty.call(message, "gameId"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.gameId);
            if (message.host != null && Object.hasOwnProperty.call(message, "host"))
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.host);
            if (message.players != null && message.players.length)
                for (let i = 0; i < message.players.length; ++i)
                    $root.game.Player.encode(message.players[i], writer.uint32(/* id 3, wireType 2 =*/26).fork()).ldelim();
            if (message.maxPlayers != null && Object.hasOwnProperty.call(message, "maxPlayers"))
                writer.uint32(/* id 4, wireType 0 =*/32).int32(message.maxPlayers);
            if (message.joinedPlayer != null && Object.hasOwnProperty.call(message, "joinedPlayer"))
                $root.game.Player.encode(message.joinedPlayer, writer.uint32(/* id 5, wireType 2 =*/42).fork()).ldelim();
            if (message.messageType != null && Object.hasOwnProperty.call(message, "messageType"))
                writer.uint32(/* id 6, wireType 2 =*/50).string(message.messageType);
            if (message.didStart != null && Object.hasOwnProperty.call(message, "didStart"))
                writer.uint32(/* id 7, wireType 0 =*/56).bool(message.didStart);
            if (message.gameType != null && Object.hasOwnProperty.call(message, "gameType"))
                writer.uint32(/* id 8, wireType 2 =*/66).string(message.gameType);
            if (message.shufflePlayers != null && Object.hasOwnProperty.call(message, "shufflePlayers"))
                writer.uint32(/* id 11, wireType 0 =*/88).bool(message.shufflePlayers);
            if (message.didEnd != null && Object.hasOwnProperty.call(message, "didEnd"))
                writer.uint32(/* id 12, wireType 0 =*/96).bool(message.didEnd);
            if (message.currentRound != null && Object.hasOwnProperty.call(message, "currentRound"))
                writer.uint32(/* id 13, wireType 0 =*/104).int32(message.currentRound);
            if (message.totalRounds != null && Object.hasOwnProperty.call(message, "totalRounds"))
                writer.uint32(/* id 14, wireType 0 =*/112).int32(message.totalRounds);
            if (message.currentPlayer != null && Object.hasOwnProperty.call(message, "currentPlayer"))
                writer.uint32(/* id 15, wireType 2 =*/122).string(message.currentPlayer);
            if (message.holidayCash != null && Object.hasOwnProperty.call(message, "holidayCash"))
                writer.uint32(/* id 16, wireType 0 =*/128).bool(message.holidayCash);
            if (message.mortgage != null && Object.hasOwnProperty.call(message, "mortgage"))
                writer.uint32(/* id 17, wireType 0 =*/136).bool(message.mortgage);
            if (message.money != null && Object.hasOwnProperty.call(message, "money"))
                writer.uint32(/* id 18, wireType 0 =*/144).int32(message.money);
            if (message.currentStage != null && Object.hasOwnProperty.call(message, "currentStage"))
                writer.uint32(/* id 19, wireType 2 =*/154).string(message.currentStage);
            if (message.trades != null && message.trades.length)
                for (let i = 0; i < message.trades.length; ++i)
                    $root.game.trade.encode(message.trades[i], writer.uint32(/* id 20, wireType 2 =*/162).fork()).ldelim();
            if (message.positionStatus != null && message.positionStatus.length)
                for (let i = 0; i < message.positionStatus.length; ++i)
                    $root.game.positionStatus.encode(message.positionStatus[i], writer.uint32(/* id 21, wireType 2 =*/170).fork()).ldelim();
            if (message.handSize != null && Object.hasOwnProperty.call(message, "handSize"))
                writer.uint32(/* id 23, wireType 0 =*/184).int32(message.handSize);
            if (message.disconnectedPlayer != null && Object.hasOwnProperty.call(message, "disconnectedPlayer"))
                writer.uint32(/* id 24, wireType 2 =*/194).string(message.disconnectedPlayer);
            if (message.remainingPlayers != null && Object.hasOwnProperty.call(message, "remainingPlayers"))
                writer.uint32(/* id 25, wireType 0 =*/200).int32(message.remainingPlayers);
            if (message.dice != null && Object.hasOwnProperty.call(message, "dice"))
                writer.uint32(/* id 26, wireType 2 =*/210).string(message.dice);
            if (message.unoPlayers != null && message.unoPlayers.length)
                for (let i = 0; i < message.unoPlayers.length; ++i)
                    $root.game.UnoPlayer.encode(message.unoPlayers[i], writer.uint32(/* id 27, wireType 2 =*/218).fork()).ldelim();
            if (message.topCard != null && Object.hasOwnProperty.call(message, "topCard"))
                writer.uint32(/* id 29, wireType 2 =*/234).string(message.topCard);
            if (message.drawPile != null && message.drawPile.length)
                for (let i = 0; i < message.drawPile.length; ++i)
                    writer.uint32(/* id 30, wireType 2 =*/242).string(message.drawPile[i]);
            if (message.skippedPlayers != null && message.skippedPlayers.length)
                for (let i = 0; i < message.skippedPlayers.length; ++i)
                    writer.uint32(/* id 31, wireType 2 =*/250).string(message.skippedPlayers[i]);
            if (message.plusAggregate != null && Object.hasOwnProperty.call(message, "plusAggregate"))
                writer.uint32(/* id 32, wireType 0 =*/256).int32(message.plusAggregate);
            if (message.currentColor != null && Object.hasOwnProperty.call(message, "currentColor"))
                writer.uint32(/* id 33, wireType 2 =*/266).string(message.currentColor);
            if (message.clockWise != null && Object.hasOwnProperty.call(message, "clockWise"))
                writer.uint32(/* id 34, wireType 0 =*/272).bool(message.clockWise);
            if (message.lastPlayedPlayer != null && Object.hasOwnProperty.call(message, "lastPlayedPlayer"))
                writer.uint32(/* id 35, wireType 2 =*/282).string(message.lastPlayedPlayer);
            if (message.saidUnoPlayers != null && message.saidUnoPlayers.length)
                for (let i = 0; i < message.saidUnoPlayers.length; ++i)
                    writer.uint32(/* id 36, wireType 2 =*/290).string(message.saidUnoPlayers[i]);
            if (message.lastDrawnPlayer != null && Object.hasOwnProperty.call(message, "lastDrawnPlayer"))
                writer.uint32(/* id 37, wireType 2 =*/298).string(message.lastDrawnPlayer);
            if (message.ludoPlayers != null && message.ludoPlayers.length)
                for (let i = 0; i < message.ludoPlayers.length; ++i)
                    $root.game.LudoPlayer.encode(message.ludoPlayers[i], writer.uint32(/* id 38, wireType 2 =*/306).fork()).ldelim();
            if (message.ludoTokens != null && message.ludoTokens.length)
                for (let i = 0; i < message.ludoTokens.length; ++i)
                    $root.game.LudoToken.encode(message.ludoTokens[i], writer.uint32(/* id 39, wireType 2 =*/314).fork()).ldelim();
            if (message.diceValue != null && Object.hasOwnProperty.call(message, "diceValue"))
                writer.uint32(/* id 40, wireType 0 =*/320).int32(message.diceValue);
            if (message.sixAggregate != null && Object.hasOwnProperty.call(message, "sixAggregate"))
                writer.uint32(/* id 41, wireType 0 =*/328).int32(message.sixAggregate);
            if (message.turnAggregate != null && Object.hasOwnProperty.call(message, "turnAggregate"))
                writer.uint32(/* id 42, wireType 0 =*/336).int32(message.turnAggregate);
            if (message.firstSixState != null && Object.hasOwnProperty.call(message, "firstSixState"))
                $root.game.FirstSixState.encode(message.firstSixState, writer.uint32(/* id 43, wireType 2 =*/346).fork()).ldelim();
            if (message.rollCount != null && Object.hasOwnProperty.call(message, "rollCount"))
                writer.uint32(/* id 44, wireType 0 =*/352).int32(message.rollCount);
            if (message.moveCount != null && Object.hasOwnProperty.call(message, "moveCount"))
                writer.uint32(/* id 45, wireType 0 =*/360).int32(message.moveCount);
            if (message.lastMovedPlayer != null && Object.hasOwnProperty.call(message, "lastMovedPlayer"))
                writer.uint32(/* id 46, wireType 2 =*/370).string(message.lastMovedPlayer);
            if (message.monopolyBoardTheme != null && Object.hasOwnProperty.call(message, "monopolyBoardTheme"))
                writer.uint32(/* id 47, wireType 2 =*/378).string(message.monopolyBoardTheme);
            if (message.dicePair != null && Object.hasOwnProperty.call(message, "dicePair"))
                $root.game.DicePair.encode(message.dicePair, writer.uint32(/* id 48, wireType 2 =*/386).fork()).ldelim();
            if (message.doubleAggregate != null && Object.hasOwnProperty.call(message, "doubleAggregate"))
                writer.uint32(/* id 49, wireType 0 =*/392).int32(message.doubleAggregate);
            if (message.vacationPlayers != null && message.vacationPlayers.length)
                for (let i = 0; i < message.vacationPlayers.length; ++i)
                    writer.uint32(/* id 50, wireType 2 =*/402).string(message.vacationPlayers[i]);
            if (message.auctionStatus != null && Object.hasOwnProperty.call(message, "auctionStatus"))
                $root.game.AuctionStatus.encode(message.auctionStatus, writer.uint32(/* id 51, wireType 2 =*/410).fork()).ldelim();
            if (message.totalCards != null && Object.hasOwnProperty.call(message, "totalCards"))
                writer.uint32(/* id 52, wireType 0 =*/416).int32(message.totalCards);
            if (message.vacationPosition != null && Object.hasOwnProperty.call(message, "vacationPosition"))
                writer.uint32(/* id 53, wireType 0 =*/424).int32(message.vacationPosition);
            if (message.jailPosition != null && Object.hasOwnProperty.call(message, "jailPosition"))
                writer.uint32(/* id 54, wireType 0 =*/432).int32(message.jailPosition);
            if (message.jailAggregate != null && message.jailAggregate.length)
                for (let i = 0; i < message.jailAggregate.length; ++i)
                    $root.game.jailAggregate.encode(message.jailAggregate[i], writer.uint32(/* id 55, wireType 2 =*/442).fork()).ldelim();
            if (message.jailedPlayers != null && message.jailedPlayers.length)
                for (let i = 0; i < message.jailedPlayers.length; ++i)
                    writer.uint32(/* id 56, wireType 2 =*/450).string(message.jailedPlayers[i]);
            if (message.reconnectedPlayer != null && Object.hasOwnProperty.call(message, "reconnectedPlayer"))
                writer.uint32(/* id 57, wireType 2 =*/458).string(message.reconnectedPlayer);
            if (message.didWin != null && Object.hasOwnProperty.call(message, "didWin"))
                writer.uint32(/* id 58, wireType 0 =*/464).bool(message.didWin);
            if (message.winnerList != null && message.winnerList.length)
                for (let i = 0; i < message.winnerList.length; ++i)
                    writer.uint32(/* id 59, wireType 2 =*/474).string(message.winnerList[i]);
            if (message.showColorGrid != null && Object.hasOwnProperty.call(message, "showColorGrid"))
                writer.uint32(/* id 60, wireType 0 =*/480).bool(message.showColorGrid);
            if (message.isPrivate != null && Object.hasOwnProperty.call(message, "isPrivate"))
                writer.uint32(/* id 61, wireType 0 =*/488).bool(message.isPrivate);
            if (message.theme != null && Object.hasOwnProperty.call(message, "theme"))
                writer.uint32(/* id 62, wireType 2 =*/498).string(message.theme);
            if (message.auction != null && Object.hasOwnProperty.call(message, "auction"))
                writer.uint32(/* id 63, wireType 0 =*/504).bool(message.auction);
            if (message.evenBuild != null && Object.hasOwnProperty.call(message, "evenBuild"))
                writer.uint32(/* id 64, wireType 0 =*/512).bool(message.evenBuild);
            if (message.rejectedTrades != null && message.rejectedTrades.length)
                for (let i = 0; i < message.rejectedTrades.length; ++i)
                    $root.game.trade.encode(message.rejectedTrades[i], writer.uint32(/* id 65, wireType 2 =*/522).fork()).ldelim();
            if (message.isBotMode != null && Object.hasOwnProperty.call(message, "isBotMode"))
                writer.uint32(/* id 66, wireType 0 =*/528).bool(message.isBotMode);
            return writer;
        };

        /**
         * Encodes the specified GameInfo message, length delimited. Does not implicitly {@link game.GameInfo.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.GameInfo
         * @static
         * @param {game.IGameInfo} message GameInfo message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        GameInfo.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a GameInfo message from the specified reader or buffer.
         * @function decode
         * @memberof game.GameInfo
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.GameInfo} GameInfo
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GameInfo.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.GameInfo();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.gameId = reader.string();
                        break;
                    }
                case 2: {
                        message.host = reader.string();
                        break;
                    }
                case 3: {
                        if (!(message.players && message.players.length))
                            message.players = [];
                        message.players.push($root.game.Player.decode(reader, reader.uint32()));
                        break;
                    }
                case 4: {
                        message.maxPlayers = reader.int32();
                        break;
                    }
                case 5: {
                        message.joinedPlayer = $root.game.Player.decode(reader, reader.uint32());
                        break;
                    }
                case 6: {
                        message.messageType = reader.string();
                        break;
                    }
                case 7: {
                        message.didStart = reader.bool();
                        break;
                    }
                case 8: {
                        message.gameType = reader.string();
                        break;
                    }
                case 11: {
                        message.shufflePlayers = reader.bool();
                        break;
                    }
                case 12: {
                        message.didEnd = reader.bool();
                        break;
                    }
                case 13: {
                        message.currentRound = reader.int32();
                        break;
                    }
                case 14: {
                        message.totalRounds = reader.int32();
                        break;
                    }
                case 15: {
                        message.currentPlayer = reader.string();
                        break;
                    }
                case 16: {
                        message.holidayCash = reader.bool();
                        break;
                    }
                case 17: {
                        message.mortgage = reader.bool();
                        break;
                    }
                case 18: {
                        message.money = reader.int32();
                        break;
                    }
                case 19: {
                        message.currentStage = reader.string();
                        break;
                    }
                case 20: {
                        if (!(message.trades && message.trades.length))
                            message.trades = [];
                        message.trades.push($root.game.trade.decode(reader, reader.uint32()));
                        break;
                    }
                case 21: {
                        if (!(message.positionStatus && message.positionStatus.length))
                            message.positionStatus = [];
                        message.positionStatus.push($root.game.positionStatus.decode(reader, reader.uint32()));
                        break;
                    }
                case 23: {
                        message.handSize = reader.int32();
                        break;
                    }
                case 24: {
                        message.disconnectedPlayer = reader.string();
                        break;
                    }
                case 25: {
                        message.remainingPlayers = reader.int32();
                        break;
                    }
                case 26: {
                        message.dice = reader.string();
                        break;
                    }
                case 27: {
                        if (!(message.unoPlayers && message.unoPlayers.length))
                            message.unoPlayers = [];
                        message.unoPlayers.push($root.game.UnoPlayer.decode(reader, reader.uint32()));
                        break;
                    }
                case 29: {
                        message.topCard = reader.string();
                        break;
                    }
                case 30: {
                        if (!(message.drawPile && message.drawPile.length))
                            message.drawPile = [];
                        message.drawPile.push(reader.string());
                        break;
                    }
                case 31: {
                        if (!(message.skippedPlayers && message.skippedPlayers.length))
                            message.skippedPlayers = [];
                        message.skippedPlayers.push(reader.string());
                        break;
                    }
                case 32: {
                        message.plusAggregate = reader.int32();
                        break;
                    }
                case 33: {
                        message.currentColor = reader.string();
                        break;
                    }
                case 34: {
                        message.clockWise = reader.bool();
                        break;
                    }
                case 35: {
                        message.lastPlayedPlayer = reader.string();
                        break;
                    }
                case 36: {
                        if (!(message.saidUnoPlayers && message.saidUnoPlayers.length))
                            message.saidUnoPlayers = [];
                        message.saidUnoPlayers.push(reader.string());
                        break;
                    }
                case 37: {
                        message.lastDrawnPlayer = reader.string();
                        break;
                    }
                case 38: {
                        if (!(message.ludoPlayers && message.ludoPlayers.length))
                            message.ludoPlayers = [];
                        message.ludoPlayers.push($root.game.LudoPlayer.decode(reader, reader.uint32()));
                        break;
                    }
                case 39: {
                        if (!(message.ludoTokens && message.ludoTokens.length))
                            message.ludoTokens = [];
                        message.ludoTokens.push($root.game.LudoToken.decode(reader, reader.uint32()));
                        break;
                    }
                case 40: {
                        message.diceValue = reader.int32();
                        break;
                    }
                case 41: {
                        message.sixAggregate = reader.int32();
                        break;
                    }
                case 42: {
                        message.turnAggregate = reader.int32();
                        break;
                    }
                case 43: {
                        message.firstSixState = $root.game.FirstSixState.decode(reader, reader.uint32());
                        break;
                    }
                case 44: {
                        message.rollCount = reader.int32();
                        break;
                    }
                case 45: {
                        message.moveCount = reader.int32();
                        break;
                    }
                case 46: {
                        message.lastMovedPlayer = reader.string();
                        break;
                    }
                case 47: {
                        message.monopolyBoardTheme = reader.string();
                        break;
                    }
                case 48: {
                        message.dicePair = $root.game.DicePair.decode(reader, reader.uint32());
                        break;
                    }
                case 49: {
                        message.doubleAggregate = reader.int32();
                        break;
                    }
                case 50: {
                        if (!(message.vacationPlayers && message.vacationPlayers.length))
                            message.vacationPlayers = [];
                        message.vacationPlayers.push(reader.string());
                        break;
                    }
                case 51: {
                        message.auctionStatus = $root.game.AuctionStatus.decode(reader, reader.uint32());
                        break;
                    }
                case 52: {
                        message.totalCards = reader.int32();
                        break;
                    }
                case 53: {
                        message.vacationPosition = reader.int32();
                        break;
                    }
                case 54: {
                        message.jailPosition = reader.int32();
                        break;
                    }
                case 55: {
                        if (!(message.jailAggregate && message.jailAggregate.length))
                            message.jailAggregate = [];
                        message.jailAggregate.push($root.game.jailAggregate.decode(reader, reader.uint32()));
                        break;
                    }
                case 56: {
                        if (!(message.jailedPlayers && message.jailedPlayers.length))
                            message.jailedPlayers = [];
                        message.jailedPlayers.push(reader.string());
                        break;
                    }
                case 57: {
                        message.reconnectedPlayer = reader.string();
                        break;
                    }
                case 58: {
                        message.didWin = reader.bool();
                        break;
                    }
                case 59: {
                        if (!(message.winnerList && message.winnerList.length))
                            message.winnerList = [];
                        message.winnerList.push(reader.string());
                        break;
                    }
                case 60: {
                        message.showColorGrid = reader.bool();
                        break;
                    }
                case 61: {
                        message.isPrivate = reader.bool();
                        break;
                    }
                case 66: {
                        message.isBotMode = reader.bool();
                        break;
                    }
                case 62: {
                        message.theme = reader.string();
                        break;
                    }
                case 63: {
                        message.auction = reader.bool();
                        break;
                    }
                case 64: {
                        message.evenBuild = reader.bool();
                        break;
                    }
                case 65: {
                        if (!(message.rejectedTrades && message.rejectedTrades.length))
                            message.rejectedTrades = [];
                        message.rejectedTrades.push($root.game.trade.decode(reader, reader.uint32()));
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a GameInfo message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.GameInfo
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.GameInfo} GameInfo
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        GameInfo.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a GameInfo message.
         * @function verify
         * @memberof game.GameInfo
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        GameInfo.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            let properties = {};
            if (message.gameId != null && message.hasOwnProperty("gameId"))
                if (!$util.isString(message.gameId))
                    return "gameId: string expected";
            if (message.host != null && message.hasOwnProperty("host"))
                if (!$util.isString(message.host))
                    return "host: string expected";
            if (message.players != null && message.hasOwnProperty("players")) {
                if (!Array.isArray(message.players))
                    return "players: array expected";
                for (let i = 0; i < message.players.length; ++i) {
                    let error = $root.game.Player.verify(message.players[i]);
                    if (error)
                        return "players." + error;
                }
            }
            if (message.maxPlayers != null && message.hasOwnProperty("maxPlayers"))
                if (!$util.isInteger(message.maxPlayers))
                    return "maxPlayers: integer expected";
            if (message.joinedPlayer != null && message.hasOwnProperty("joinedPlayer")) {
                let error = $root.game.Player.verify(message.joinedPlayer);
                if (error)
                    return "joinedPlayer." + error;
            }
            if (message.messageType != null && message.hasOwnProperty("messageType"))
                if (!$util.isString(message.messageType))
                    return "messageType: string expected";
            if (message.didStart != null && message.hasOwnProperty("didStart"))
                if (typeof message.didStart !== "boolean")
                    return "didStart: boolean expected";
            if (message.gameType != null && message.hasOwnProperty("gameType"))
                if (!$util.isString(message.gameType))
                    return "gameType: string expected";
            if (message.shufflePlayers != null && message.hasOwnProperty("shufflePlayers"))
                if (typeof message.shufflePlayers !== "boolean")
                    return "shufflePlayers: boolean expected";
            if (message.didEnd != null && message.hasOwnProperty("didEnd"))
                if (typeof message.didEnd !== "boolean")
                    return "didEnd: boolean expected";
            if (message.currentRound != null && message.hasOwnProperty("currentRound")) {
                properties._currentRound = 1;
                if (!$util.isInteger(message.currentRound))
                    return "currentRound: integer expected";
            }
            if (message.totalRounds != null && message.hasOwnProperty("totalRounds")) {
                properties._totalRounds = 1;
                if (!$util.isInteger(message.totalRounds))
                    return "totalRounds: integer expected";
            }
            if (message.currentPlayer != null && message.hasOwnProperty("currentPlayer")) {
                properties._currentPlayer = 1;
                if (!$util.isString(message.currentPlayer))
                    return "currentPlayer: string expected";
            }
            if (message.holidayCash != null && message.hasOwnProperty("holidayCash")) {
                properties._holidayCash = 1;
                if (typeof message.holidayCash !== "boolean")
                    return "holidayCash: boolean expected";
            }
            if (message.mortgage != null && message.hasOwnProperty("mortgage")) {
                properties._mortgage = 1;
                if (typeof message.mortgage !== "boolean")
                    return "mortgage: boolean expected";
            }
            if (message.money != null && message.hasOwnProperty("money")) {
                properties._money = 1;
                if (!$util.isInteger(message.money))
                    return "money: integer expected";
            }
            if (message.currentStage != null && message.hasOwnProperty("currentStage"))
                if (!$util.isString(message.currentStage))
                    return "currentStage: string expected";
            if (message.trades != null && message.hasOwnProperty("trades")) {
                if (!Array.isArray(message.trades))
                    return "trades: array expected";
                for (let i = 0; i < message.trades.length; ++i) {
                    let error = $root.game.trade.verify(message.trades[i]);
                    if (error)
                        return "trades." + error;
                }
            }
            if (message.positionStatus != null && message.hasOwnProperty("positionStatus")) {
                if (!Array.isArray(message.positionStatus))
                    return "positionStatus: array expected";
                for (let i = 0; i < message.positionStatus.length; ++i) {
                    let error = $root.game.positionStatus.verify(message.positionStatus[i]);
                    if (error)
                        return "positionStatus." + error;
                }
            }
            if (message.handSize != null && message.hasOwnProperty("handSize")) {
                properties._handSize = 1;
                if (!$util.isInteger(message.handSize))
                    return "handSize: integer expected";
            }
            if (message.disconnectedPlayer != null && message.hasOwnProperty("disconnectedPlayer"))
                if (!$util.isString(message.disconnectedPlayer))
                    return "disconnectedPlayer: string expected";
            if (message.remainingPlayers != null && message.hasOwnProperty("remainingPlayers")) {
                properties._remainingPlayers = 1;
                if (!$util.isInteger(message.remainingPlayers))
                    return "remainingPlayers: integer expected";
            }
            if (message.dice != null && message.hasOwnProperty("dice")) {
                properties._dice = 1;
                if (!$util.isString(message.dice))
                    return "dice: string expected";
            }
            if (message.unoPlayers != null && message.hasOwnProperty("unoPlayers")) {
                if (!Array.isArray(message.unoPlayers))
                    return "unoPlayers: array expected";
                for (let i = 0; i < message.unoPlayers.length; ++i) {
                    let error = $root.game.UnoPlayer.verify(message.unoPlayers[i]);
                    if (error)
                        return "unoPlayers." + error;
                }
            }
            if (message.topCard != null && message.hasOwnProperty("topCard"))
                if (!$util.isString(message.topCard))
                    return "topCard: string expected";
            if (message.drawPile != null && message.hasOwnProperty("drawPile")) {
                if (!Array.isArray(message.drawPile))
                    return "drawPile: array expected";
                for (let i = 0; i < message.drawPile.length; ++i)
                    if (!$util.isString(message.drawPile[i]))
                        return "drawPile: string[] expected";
            }
            if (message.skippedPlayers != null && message.hasOwnProperty("skippedPlayers")) {
                if (!Array.isArray(message.skippedPlayers))
                    return "skippedPlayers: array expected";
                for (let i = 0; i < message.skippedPlayers.length; ++i)
                    if (!$util.isString(message.skippedPlayers[i]))
                        return "skippedPlayers: string[] expected";
            }
            if (message.plusAggregate != null && message.hasOwnProperty("plusAggregate"))
                if (!$util.isInteger(message.plusAggregate))
                    return "plusAggregate: integer expected";
            if (message.currentColor != null && message.hasOwnProperty("currentColor")) {
                properties._currentColor = 1;
                if (!$util.isString(message.currentColor))
                    return "currentColor: string expected";
            }
            if (message.clockWise != null && message.hasOwnProperty("clockWise")) {
                properties._clockWise = 1;
                if (typeof message.clockWise !== "boolean")
                    return "clockWise: boolean expected";
            }
            if (message.lastPlayedPlayer != null && message.hasOwnProperty("lastPlayedPlayer")) {
                properties._lastPlayedPlayer = 1;
                if (!$util.isString(message.lastPlayedPlayer))
                    return "lastPlayedPlayer: string expected";
            }
            if (message.saidUnoPlayers != null && message.hasOwnProperty("saidUnoPlayers")) {
                if (!Array.isArray(message.saidUnoPlayers))
                    return "saidUnoPlayers: array expected";
                for (let i = 0; i < message.saidUnoPlayers.length; ++i)
                    if (!$util.isString(message.saidUnoPlayers[i]))
                        return "saidUnoPlayers: string[] expected";
            }
            if (message.lastDrawnPlayer != null && message.hasOwnProperty("lastDrawnPlayer")) {
                properties._lastDrawnPlayer = 1;
                if (!$util.isString(message.lastDrawnPlayer))
                    return "lastDrawnPlayer: string expected";
            }
            if (message.ludoPlayers != null && message.hasOwnProperty("ludoPlayers")) {
                if (!Array.isArray(message.ludoPlayers))
                    return "ludoPlayers: array expected";
                for (let i = 0; i < message.ludoPlayers.length; ++i) {
                    let error = $root.game.LudoPlayer.verify(message.ludoPlayers[i]);
                    if (error)
                        return "ludoPlayers." + error;
                }
            }
            if (message.ludoTokens != null && message.hasOwnProperty("ludoTokens")) {
                if (!Array.isArray(message.ludoTokens))
                    return "ludoTokens: array expected";
                for (let i = 0; i < message.ludoTokens.length; ++i) {
                    let error = $root.game.LudoToken.verify(message.ludoTokens[i]);
                    if (error)
                        return "ludoTokens." + error;
                }
            }
            if (message.diceValue != null && message.hasOwnProperty("diceValue"))
                if (!$util.isInteger(message.diceValue))
                    return "diceValue: integer expected";
            if (message.sixAggregate != null && message.hasOwnProperty("sixAggregate")) {
                properties._sixAggregate = 1;
                if (!$util.isInteger(message.sixAggregate))
                    return "sixAggregate: integer expected";
            }
            if (message.turnAggregate != null && message.hasOwnProperty("turnAggregate")) {
                properties._turnAggregate = 1;
                if (!$util.isInteger(message.turnAggregate))
                    return "turnAggregate: integer expected";
            }
            if (message.firstSixState != null && message.hasOwnProperty("firstSixState")) {
                let error = $root.game.FirstSixState.verify(message.firstSixState);
                if (error)
                    return "firstSixState." + error;
            }
            if (message.rollCount != null && message.hasOwnProperty("rollCount")) {
                properties._rollCount = 1;
                if (!$util.isInteger(message.rollCount))
                    return "rollCount: integer expected";
            }
            if (message.moveCount != null && message.hasOwnProperty("moveCount")) {
                properties._moveCount = 1;
                if (!$util.isInteger(message.moveCount))
                    return "moveCount: integer expected";
            }
            if (message.lastMovedPlayer != null && message.hasOwnProperty("lastMovedPlayer"))
                if (!$util.isString(message.lastMovedPlayer))
                    return "lastMovedPlayer: string expected";
            if (message.monopolyBoardTheme != null && message.hasOwnProperty("monopolyBoardTheme"))
                if (!$util.isString(message.monopolyBoardTheme))
                    return "monopolyBoardTheme: string expected";
            if (message.dicePair != null && message.hasOwnProperty("dicePair")) {
                let error = $root.game.DicePair.verify(message.dicePair);
                if (error)
                    return "dicePair." + error;
            }
            if (message.doubleAggregate != null && message.hasOwnProperty("doubleAggregate"))
                if (!$util.isInteger(message.doubleAggregate))
                    return "doubleAggregate: integer expected";
            if (message.vacationPlayers != null && message.hasOwnProperty("vacationPlayers")) {
                if (!Array.isArray(message.vacationPlayers))
                    return "vacationPlayers: array expected";
                for (let i = 0; i < message.vacationPlayers.length; ++i)
                    if (!$util.isString(message.vacationPlayers[i]))
                        return "vacationPlayers: string[] expected";
            }
            if (message.auctionStatus != null && message.hasOwnProperty("auctionStatus")) {
                properties._auctionStatus = 1;
                {
                    let error = $root.game.AuctionStatus.verify(message.auctionStatus);
                    if (error)
                        return "auctionStatus." + error;
                }
            }
            if (message.totalCards != null && message.hasOwnProperty("totalCards"))
                if (!$util.isInteger(message.totalCards))
                    return "totalCards: integer expected";
            if (message.vacationPosition != null && message.hasOwnProperty("vacationPosition"))
                if (!$util.isInteger(message.vacationPosition))
                    return "vacationPosition: integer expected";
            if (message.jailPosition != null && message.hasOwnProperty("jailPosition"))
                if (!$util.isInteger(message.jailPosition))
                    return "jailPosition: integer expected";
            if (message.jailAggregate != null && message.hasOwnProperty("jailAggregate")) {
                if (!Array.isArray(message.jailAggregate))
                    return "jailAggregate: array expected";
                for (let i = 0; i < message.jailAggregate.length; ++i) {
                    let error = $root.game.jailAggregate.verify(message.jailAggregate[i]);
                    if (error)
                        return "jailAggregate." + error;
                }
            }
            if (message.jailedPlayers != null && message.hasOwnProperty("jailedPlayers")) {
                if (!Array.isArray(message.jailedPlayers))
                    return "jailedPlayers: array expected";
                for (let i = 0; i < message.jailedPlayers.length; ++i)
                    if (!$util.isString(message.jailedPlayers[i]))
                        return "jailedPlayers: string[] expected";
            }
            if (message.reconnectedPlayer != null && message.hasOwnProperty("reconnectedPlayer"))
                if (!$util.isString(message.reconnectedPlayer))
                    return "reconnectedPlayer: string expected";
            if (message.didWin != null && message.hasOwnProperty("didWin"))
                if (typeof message.didWin !== "boolean")
                    return "didWin: boolean expected";
            if (message.winnerList != null && message.hasOwnProperty("winnerList")) {
                if (!Array.isArray(message.winnerList))
                    return "winnerList: array expected";
                for (let i = 0; i < message.winnerList.length; ++i)
                    if (!$util.isString(message.winnerList[i]))
                        return "winnerList: string[] expected";
            }
            if (message.showColorGrid != null && message.hasOwnProperty("showColorGrid"))
                if (typeof message.showColorGrid !== "boolean")
                    return "showColorGrid: boolean expected";
            if (message.isPrivate != null && message.hasOwnProperty("isPrivate"))
                if (typeof message.isPrivate !== "boolean")
                    return "isPrivate: boolean expected";
            if (message.isBotMode != null && message.hasOwnProperty("isBotMode"))
                if (typeof message.isBotMode !== "boolean")
                    return "isBotMode: boolean expected";
            if (message.theme != null && message.hasOwnProperty("theme"))
                if (!$util.isString(message.theme))
                    return "theme: string expected";
            if (message.auction != null && message.hasOwnProperty("auction")) {
                properties._auction = 1;
                if (typeof message.auction !== "boolean")
                    return "auction: boolean expected";
            }
            if (message.evenBuild != null && message.hasOwnProperty("evenBuild")) {
                properties._evenBuild = 1;
                if (typeof message.evenBuild !== "boolean")
                    return "evenBuild: boolean expected";
            }
            if (message.rejectedTrades != null && message.hasOwnProperty("rejectedTrades")) {
                if (!Array.isArray(message.rejectedTrades))
                    return "rejectedTrades: array expected";
                for (let i = 0; i < message.rejectedTrades.length; ++i) {
                    let error = $root.game.trade.verify(message.rejectedTrades[i]);
                    if (error)
                        return "rejectedTrades." + error;
                }
            }
            return null;
        };

        /**
         * Creates a GameInfo message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.GameInfo
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.GameInfo} GameInfo
         */
        GameInfo.fromObject = function fromObject(object) {
            if (object instanceof $root.game.GameInfo)
                return object;
            let message = new $root.game.GameInfo();
            if (object.gameId != null)
                message.gameId = String(object.gameId);
            if (object.host != null)
                message.host = String(object.host);
            if (object.players) {
                if (!Array.isArray(object.players))
                    throw TypeError(".game.GameInfo.players: array expected");
                message.players = [];
                for (let i = 0; i < object.players.length; ++i) {
                    if (typeof object.players[i] !== "object")
                        throw TypeError(".game.GameInfo.players: object expected");
                    message.players[i] = $root.game.Player.fromObject(object.players[i]);
                }
            }
            if (object.maxPlayers != null)
                message.maxPlayers = object.maxPlayers | 0;
            if (object.joinedPlayer != null) {
                if (typeof object.joinedPlayer !== "object")
                    throw TypeError(".game.GameInfo.joinedPlayer: object expected");
                message.joinedPlayer = $root.game.Player.fromObject(object.joinedPlayer);
            }
            if (object.messageType != null)
                message.messageType = String(object.messageType);
            if (object.didStart != null)
                message.didStart = Boolean(object.didStart);
            if (object.gameType != null)
                message.gameType = String(object.gameType);
            if (object.shufflePlayers != null)
                message.shufflePlayers = Boolean(object.shufflePlayers);
            if (object.didEnd != null)
                message.didEnd = Boolean(object.didEnd);
            if (object.currentRound != null)
                message.currentRound = object.currentRound | 0;
            if (object.totalRounds != null)
                message.totalRounds = object.totalRounds | 0;
            if (object.currentPlayer != null)
                message.currentPlayer = String(object.currentPlayer);
            if (object.holidayCash != null)
                message.holidayCash = Boolean(object.holidayCash);
            if (object.mortgage != null)
                message.mortgage = Boolean(object.mortgage);
            if (object.money != null)
                message.money = object.money | 0;
            if (object.currentStage != null)
                message.currentStage = String(object.currentStage);
            if (object.trades) {
                if (!Array.isArray(object.trades))
                    throw TypeError(".game.GameInfo.trades: array expected");
                message.trades = [];
                for (let i = 0; i < object.trades.length; ++i) {
                    if (typeof object.trades[i] !== "object")
                        throw TypeError(".game.GameInfo.trades: object expected");
                    message.trades[i] = $root.game.trade.fromObject(object.trades[i]);
                }
            }
            if (object.positionStatus) {
                if (!Array.isArray(object.positionStatus))
                    throw TypeError(".game.GameInfo.positionStatus: array expected");
                message.positionStatus = [];
                for (let i = 0; i < object.positionStatus.length; ++i) {
                    if (typeof object.positionStatus[i] !== "object")
                        throw TypeError(".game.GameInfo.positionStatus: object expected");
                    message.positionStatus[i] = $root.game.positionStatus.fromObject(object.positionStatus[i]);
                }
            }
            if (object.handSize != null)
                message.handSize = object.handSize | 0;
            if (object.disconnectedPlayer != null)
                message.disconnectedPlayer = String(object.disconnectedPlayer);
            if (object.remainingPlayers != null)
                message.remainingPlayers = object.remainingPlayers | 0;
            if (object.dice != null)
                message.dice = String(object.dice);
            if (object.unoPlayers) {
                if (!Array.isArray(object.unoPlayers))
                    throw TypeError(".game.GameInfo.unoPlayers: array expected");
                message.unoPlayers = [];
                for (let i = 0; i < object.unoPlayers.length; ++i) {
                    if (typeof object.unoPlayers[i] !== "object")
                        throw TypeError(".game.GameInfo.unoPlayers: object expected");
                    message.unoPlayers[i] = $root.game.UnoPlayer.fromObject(object.unoPlayers[i]);
                }
            }
            if (object.topCard != null)
                message.topCard = String(object.topCard);
            if (object.drawPile) {
                if (!Array.isArray(object.drawPile))
                    throw TypeError(".game.GameInfo.drawPile: array expected");
                message.drawPile = [];
                for (let i = 0; i < object.drawPile.length; ++i)
                    message.drawPile[i] = String(object.drawPile[i]);
            }
            if (object.skippedPlayers) {
                if (!Array.isArray(object.skippedPlayers))
                    throw TypeError(".game.GameInfo.skippedPlayers: array expected");
                message.skippedPlayers = [];
                for (let i = 0; i < object.skippedPlayers.length; ++i)
                    message.skippedPlayers[i] = String(object.skippedPlayers[i]);
            }
            if (object.plusAggregate != null)
                message.plusAggregate = object.plusAggregate | 0;
            if (object.currentColor != null)
                message.currentColor = String(object.currentColor);
            if (object.clockWise != null)
                message.clockWise = Boolean(object.clockWise);
            if (object.lastPlayedPlayer != null)
                message.lastPlayedPlayer = String(object.lastPlayedPlayer);
            if (object.saidUnoPlayers) {
                if (!Array.isArray(object.saidUnoPlayers))
                    throw TypeError(".game.GameInfo.saidUnoPlayers: array expected");
                message.saidUnoPlayers = [];
                for (let i = 0; i < object.saidUnoPlayers.length; ++i)
                    message.saidUnoPlayers[i] = String(object.saidUnoPlayers[i]);
            }
            if (object.lastDrawnPlayer != null)
                message.lastDrawnPlayer = String(object.lastDrawnPlayer);
            if (object.ludoPlayers) {
                if (!Array.isArray(object.ludoPlayers))
                    throw TypeError(".game.GameInfo.ludoPlayers: array expected");
                message.ludoPlayers = [];
                for (let i = 0; i < object.ludoPlayers.length; ++i) {
                    if (typeof object.ludoPlayers[i] !== "object")
                        throw TypeError(".game.GameInfo.ludoPlayers: object expected");
                    message.ludoPlayers[i] = $root.game.LudoPlayer.fromObject(object.ludoPlayers[i]);
                }
            }
            if (object.ludoTokens) {
                if (!Array.isArray(object.ludoTokens))
                    throw TypeError(".game.GameInfo.ludoTokens: array expected");
                message.ludoTokens = [];
                for (let i = 0; i < object.ludoTokens.length; ++i) {
                    if (typeof object.ludoTokens[i] !== "object")
                        throw TypeError(".game.GameInfo.ludoTokens: object expected");
                    message.ludoTokens[i] = $root.game.LudoToken.fromObject(object.ludoTokens[i]);
                }
            }
            if (object.diceValue != null)
                message.diceValue = object.diceValue | 0;
            if (object.sixAggregate != null)
                message.sixAggregate = object.sixAggregate | 0;
            if (object.turnAggregate != null)
                message.turnAggregate = object.turnAggregate | 0;
            if (object.firstSixState != null) {
                if (typeof object.firstSixState !== "object")
                    throw TypeError(".game.GameInfo.firstSixState: object expected");
                message.firstSixState = $root.game.FirstSixState.fromObject(object.firstSixState);
            }
            if (object.rollCount != null)
                message.rollCount = object.rollCount | 0;
            if (object.moveCount != null)
                message.moveCount = object.moveCount | 0;
            if (object.lastMovedPlayer != null)
                message.lastMovedPlayer = String(object.lastMovedPlayer);
            if (object.monopolyBoardTheme != null)
                message.monopolyBoardTheme = String(object.monopolyBoardTheme);
            if (object.dicePair != null) {
                if (typeof object.dicePair !== "object")
                    throw TypeError(".game.GameInfo.dicePair: object expected");
                message.dicePair = $root.game.DicePair.fromObject(object.dicePair);
            }
            if (object.doubleAggregate != null)
                message.doubleAggregate = object.doubleAggregate | 0;
            if (object.vacationPlayers) {
                if (!Array.isArray(object.vacationPlayers))
                    throw TypeError(".game.GameInfo.vacationPlayers: array expected");
                message.vacationPlayers = [];
                for (let i = 0; i < object.vacationPlayers.length; ++i)
                    message.vacationPlayers[i] = String(object.vacationPlayers[i]);
            }
            if (object.auctionStatus != null) {
                if (typeof object.auctionStatus !== "object")
                    throw TypeError(".game.GameInfo.auctionStatus: object expected");
                message.auctionStatus = $root.game.AuctionStatus.fromObject(object.auctionStatus);
            }
            if (object.totalCards != null)
                message.totalCards = object.totalCards | 0;
            if (object.vacationPosition != null)
                message.vacationPosition = object.vacationPosition | 0;
            if (object.jailPosition != null)
                message.jailPosition = object.jailPosition | 0;
            if (object.jailAggregate) {
                if (!Array.isArray(object.jailAggregate))
                    throw TypeError(".game.GameInfo.jailAggregate: array expected");
                message.jailAggregate = [];
                for (let i = 0; i < object.jailAggregate.length; ++i) {
                    if (typeof object.jailAggregate[i] !== "object")
                        throw TypeError(".game.GameInfo.jailAggregate: object expected");
                    message.jailAggregate[i] = $root.game.jailAggregate.fromObject(object.jailAggregate[i]);
                }
            }
            if (object.jailedPlayers) {
                if (!Array.isArray(object.jailedPlayers))
                    throw TypeError(".game.GameInfo.jailedPlayers: array expected");
                message.jailedPlayers = [];
                for (let i = 0; i < object.jailedPlayers.length; ++i)
                    message.jailedPlayers[i] = String(object.jailedPlayers[i]);
            }
            if (object.reconnectedPlayer != null)
                message.reconnectedPlayer = String(object.reconnectedPlayer);
            if (object.didWin != null)
                message.didWin = Boolean(object.didWin);
            if (object.winnerList) {
                if (!Array.isArray(object.winnerList))
                    throw TypeError(".game.GameInfo.winnerList: array expected");
                message.winnerList = [];
                for (let i = 0; i < object.winnerList.length; ++i)
                    message.winnerList[i] = String(object.winnerList[i]);
            }
            if (object.showColorGrid != null)
                message.showColorGrid = Boolean(object.showColorGrid);
            if (object.isPrivate != null)
                message.isPrivate = Boolean(object.isPrivate);
            if (object.isBotMode != null)
                message.isBotMode = Boolean(object.isBotMode);
            if (object.theme != null)
                message.theme = String(object.theme);
            if (object.auction != null)
                message.auction = Boolean(object.auction);
            if (object.evenBuild != null)
                message.evenBuild = Boolean(object.evenBuild);
            if (object.rejectedTrades) {
                if (!Array.isArray(object.rejectedTrades))
                    throw TypeError(".game.GameInfo.rejectedTrades: array expected");
                message.rejectedTrades = [];
                for (let i = 0; i < object.rejectedTrades.length; ++i) {
                    if (typeof object.rejectedTrades[i] !== "object")
                        throw TypeError(".game.GameInfo.rejectedTrades: object expected");
                    message.rejectedTrades[i] = $root.game.trade.fromObject(object.rejectedTrades[i]);
                }
            }
            return message;
        };

        /**
         * Creates a plain object from a GameInfo message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.GameInfo
         * @static
         * @param {game.GameInfo} message GameInfo
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        GameInfo.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.arrays || options.defaults) {
                object.players = [];
                object.trades = [];
                object.positionStatus = [];
                object.unoPlayers = [];
                object.drawPile = [];
                object.skippedPlayers = [];
                object.saidUnoPlayers = [];
                object.ludoPlayers = [];
                object.ludoTokens = [];
                object.vacationPlayers = [];
                object.jailAggregate = [];
                object.jailedPlayers = [];
                object.winnerList = [];
                object.rejectedTrades = [];
            }
            if (options.defaults) {
                object.gameId = "";
                object.host = "";
                object.maxPlayers = 0;
                object.joinedPlayer = null;
                object.messageType = "";
                object.didStart = false;
                object.gameType = "";
                object.shufflePlayers = false;
                object.didEnd = false;
                object.currentStage = "";
                object.disconnectedPlayer = "";
                object.topCard = "";
                object.plusAggregate = 0;
                object.diceValue = 0;
                object.firstSixState = null;
                object.lastMovedPlayer = "";
                object.monopolyBoardTheme = "";
                object.dicePair = null;
                object.doubleAggregate = 0;
                object.totalCards = 0;
                object.vacationPosition = 0;
                object.jailPosition = 0;
                object.reconnectedPlayer = "";
                object.didWin = false;
                object.showColorGrid = false;
                object.isPrivate = false;
                object.theme = "";
                object.isBotMode = false;
            }
            if (message.gameId != null && message.hasOwnProperty("gameId"))
                object.gameId = message.gameId;
            if (message.host != null && message.hasOwnProperty("host"))
                object.host = message.host;
            if (message.players && message.players.length) {
                object.players = [];
                for (let j = 0; j < message.players.length; ++j)
                    object.players[j] = $root.game.Player.toObject(message.players[j], options);
            }
            if (message.maxPlayers != null && message.hasOwnProperty("maxPlayers"))
                object.maxPlayers = message.maxPlayers;
            if (message.joinedPlayer != null && message.hasOwnProperty("joinedPlayer"))
                object.joinedPlayer = $root.game.Player.toObject(message.joinedPlayer, options);
            if (message.messageType != null && message.hasOwnProperty("messageType"))
                object.messageType = message.messageType;
            if (message.didStart != null && message.hasOwnProperty("didStart"))
                object.didStart = message.didStart;
            if (message.gameType != null && message.hasOwnProperty("gameType"))
                object.gameType = message.gameType;
            if (message.shufflePlayers != null && message.hasOwnProperty("shufflePlayers"))
                object.shufflePlayers = message.shufflePlayers;
            if (message.didEnd != null && message.hasOwnProperty("didEnd"))
                object.didEnd = message.didEnd;
            if (message.currentRound != null && message.hasOwnProperty("currentRound")) {
                object.currentRound = message.currentRound;
                if (options.oneofs)
                    object._currentRound = "currentRound";
            }
            if (message.totalRounds != null && message.hasOwnProperty("totalRounds")) {
                object.totalRounds = message.totalRounds;
                if (options.oneofs)
                    object._totalRounds = "totalRounds";
            }
            if (message.currentPlayer != null && message.hasOwnProperty("currentPlayer")) {
                object.currentPlayer = message.currentPlayer;
                if (options.oneofs)
                    object._currentPlayer = "currentPlayer";
            }
            if (message.holidayCash != null && message.hasOwnProperty("holidayCash")) {
                object.holidayCash = message.holidayCash;
                if (options.oneofs)
                    object._holidayCash = "holidayCash";
            }
            if (message.mortgage != null && message.hasOwnProperty("mortgage")) {
                object.mortgage = message.mortgage;
                if (options.oneofs)
                    object._mortgage = "mortgage";
            }
            if (message.money != null && message.hasOwnProperty("money")) {
                object.money = message.money;
                if (options.oneofs)
                    object._money = "money";
            }
            if (message.currentStage != null && message.hasOwnProperty("currentStage"))
                object.currentStage = message.currentStage;
            if (message.trades && message.trades.length) {
                object.trades = [];
                for (let j = 0; j < message.trades.length; ++j)
                    object.trades[j] = $root.game.trade.toObject(message.trades[j], options);
            }
            if (message.positionStatus && message.positionStatus.length) {
                object.positionStatus = [];
                for (let j = 0; j < message.positionStatus.length; ++j)
                    object.positionStatus[j] = $root.game.positionStatus.toObject(message.positionStatus[j], options);
            }
            if (message.handSize != null && message.hasOwnProperty("handSize")) {
                object.handSize = message.handSize;
                if (options.oneofs)
                    object._handSize = "handSize";
            }
            if (message.disconnectedPlayer != null && message.hasOwnProperty("disconnectedPlayer"))
                object.disconnectedPlayer = message.disconnectedPlayer;
            if (message.remainingPlayers != null && message.hasOwnProperty("remainingPlayers")) {
                object.remainingPlayers = message.remainingPlayers;
                if (options.oneofs)
                    object._remainingPlayers = "remainingPlayers";
            }
            if (message.dice != null && message.hasOwnProperty("dice")) {
                object.dice = message.dice;
                if (options.oneofs)
                    object._dice = "dice";
            }
            if (message.unoPlayers && message.unoPlayers.length) {
                object.unoPlayers = [];
                for (let j = 0; j < message.unoPlayers.length; ++j)
                    object.unoPlayers[j] = $root.game.UnoPlayer.toObject(message.unoPlayers[j], options);
            }
            if (message.topCard != null && message.hasOwnProperty("topCard"))
                object.topCard = message.topCard;
            if (message.drawPile && message.drawPile.length) {
                object.drawPile = [];
                for (let j = 0; j < message.drawPile.length; ++j)
                    object.drawPile[j] = message.drawPile[j];
            }
            if (message.skippedPlayers && message.skippedPlayers.length) {
                object.skippedPlayers = [];
                for (let j = 0; j < message.skippedPlayers.length; ++j)
                    object.skippedPlayers[j] = message.skippedPlayers[j];
            }
            if (message.plusAggregate != null && message.hasOwnProperty("plusAggregate"))
                object.plusAggregate = message.plusAggregate;
            if (message.currentColor != null && message.hasOwnProperty("currentColor")) {
                object.currentColor = message.currentColor;
                if (options.oneofs)
                    object._currentColor = "currentColor";
            }
            if (message.clockWise != null && message.hasOwnProperty("clockWise")) {
                object.clockWise = message.clockWise;
                if (options.oneofs)
                    object._clockWise = "clockWise";
            }
            if (message.lastPlayedPlayer != null && message.hasOwnProperty("lastPlayedPlayer")) {
                object.lastPlayedPlayer = message.lastPlayedPlayer;
                if (options.oneofs)
                    object._lastPlayedPlayer = "lastPlayedPlayer";
            }
            if (message.saidUnoPlayers && message.saidUnoPlayers.length) {
                object.saidUnoPlayers = [];
                for (let j = 0; j < message.saidUnoPlayers.length; ++j)
                    object.saidUnoPlayers[j] = message.saidUnoPlayers[j];
            }
            if (message.lastDrawnPlayer != null && message.hasOwnProperty("lastDrawnPlayer")) {
                object.lastDrawnPlayer = message.lastDrawnPlayer;
                if (options.oneofs)
                    object._lastDrawnPlayer = "lastDrawnPlayer";
            }
            if (message.ludoPlayers && message.ludoPlayers.length) {
                object.ludoPlayers = [];
                for (let j = 0; j < message.ludoPlayers.length; ++j)
                    object.ludoPlayers[j] = $root.game.LudoPlayer.toObject(message.ludoPlayers[j], options);
            }
            if (message.ludoTokens && message.ludoTokens.length) {
                object.ludoTokens = [];
                for (let j = 0; j < message.ludoTokens.length; ++j)
                    object.ludoTokens[j] = $root.game.LudoToken.toObject(message.ludoTokens[j], options);
            }
            if (message.diceValue != null && message.hasOwnProperty("diceValue"))
                object.diceValue = message.diceValue;
            if (message.sixAggregate != null && message.hasOwnProperty("sixAggregate")) {
                object.sixAggregate = message.sixAggregate;
                if (options.oneofs)
                    object._sixAggregate = "sixAggregate";
            }
            if (message.turnAggregate != null && message.hasOwnProperty("turnAggregate")) {
                object.turnAggregate = message.turnAggregate;
                if (options.oneofs)
                    object._turnAggregate = "turnAggregate";
            }
            if (message.firstSixState != null && message.hasOwnProperty("firstSixState"))
                object.firstSixState = $root.game.FirstSixState.toObject(message.firstSixState, options);
            if (message.rollCount != null && message.hasOwnProperty("rollCount")) {
                object.rollCount = message.rollCount;
                if (options.oneofs)
                    object._rollCount = "rollCount";
            }
            if (message.moveCount != null && message.hasOwnProperty("moveCount")) {
                object.moveCount = message.moveCount;
                if (options.oneofs)
                    object._moveCount = "moveCount";
            }
            if (message.lastMovedPlayer != null && message.hasOwnProperty("lastMovedPlayer"))
                object.lastMovedPlayer = message.lastMovedPlayer;
            if (message.monopolyBoardTheme != null && message.hasOwnProperty("monopolyBoardTheme"))
                object.monopolyBoardTheme = message.monopolyBoardTheme;
            if (message.dicePair != null && message.hasOwnProperty("dicePair"))
                object.dicePair = $root.game.DicePair.toObject(message.dicePair, options);
            if (message.doubleAggregate != null && message.hasOwnProperty("doubleAggregate"))
                object.doubleAggregate = message.doubleAggregate;
            if (message.vacationPlayers && message.vacationPlayers.length) {
                object.vacationPlayers = [];
                for (let j = 0; j < message.vacationPlayers.length; ++j)
                    object.vacationPlayers[j] = message.vacationPlayers[j];
            }
            if (message.auctionStatus != null && message.hasOwnProperty("auctionStatus")) {
                object.auctionStatus = $root.game.AuctionStatus.toObject(message.auctionStatus, options);
                if (options.oneofs)
                    object._auctionStatus = "auctionStatus";
            }
            if (message.totalCards != null && message.hasOwnProperty("totalCards"))
                object.totalCards = message.totalCards;
            if (message.vacationPosition != null && message.hasOwnProperty("vacationPosition"))
                object.vacationPosition = message.vacationPosition;
            if (message.jailPosition != null && message.hasOwnProperty("jailPosition"))
                object.jailPosition = message.jailPosition;
            if (message.jailAggregate && message.jailAggregate.length) {
                object.jailAggregate = [];
                for (let j = 0; j < message.jailAggregate.length; ++j)
                    object.jailAggregate[j] = $root.game.jailAggregate.toObject(message.jailAggregate[j], options);
            }
            if (message.jailedPlayers && message.jailedPlayers.length) {
                object.jailedPlayers = [];
                for (let j = 0; j < message.jailedPlayers.length; ++j)
                    object.jailedPlayers[j] = message.jailedPlayers[j];
            }
            if (message.reconnectedPlayer != null && message.hasOwnProperty("reconnectedPlayer"))
                object.reconnectedPlayer = message.reconnectedPlayer;
            if (message.didWin != null && message.hasOwnProperty("didWin"))
                object.didWin = message.didWin;
            if (message.winnerList && message.winnerList.length) {
                object.winnerList = [];
                for (let j = 0; j < message.winnerList.length; ++j)
                    object.winnerList[j] = message.winnerList[j];
            }
            if (message.showColorGrid != null && message.hasOwnProperty("showColorGrid"))
                object.showColorGrid = message.showColorGrid;
            if (message.isPrivate != null && message.hasOwnProperty("isPrivate"))
                object.isPrivate = message.isPrivate;
            if (message.theme != null && message.hasOwnProperty("theme"))
                object.theme = message.theme;
            if (message.auction != null && message.hasOwnProperty("auction")) {
                object.auction = message.auction;
                if (options.oneofs)
                    object._auction = "auction";
            }
            if (message.evenBuild != null && message.hasOwnProperty("evenBuild")) {
                object.evenBuild = message.evenBuild;
                if (options.oneofs)
                    object._evenBuild = "evenBuild";
            }
            if (message.rejectedTrades && message.rejectedTrades.length) {
                object.rejectedTrades = [];
                for (let j = 0; j < message.rejectedTrades.length; ++j)
                    object.rejectedTrades[j] = $root.game.trade.toObject(message.rejectedTrades[j], options);
            }
            if (message.isBotMode != null && message.hasOwnProperty("isBotMode"))
                object.isBotMode = message.isBotMode;
            return object;
        };

        /**
         * Converts this GameInfo to JSON.
         * @function toJSON
         * @memberof game.GameInfo
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        GameInfo.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for GameInfo
         * @function getTypeUrl
         * @memberof game.GameInfo
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        GameInfo.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.GameInfo";
        };

        return GameInfo;
    })();

    game.buy = (function() {

        /**
         * Properties of a buy.
         * @memberof game
         * @interface Ibuy
         * @property {string|null} [playerUid] buy playerUid
         * @property {number|null} [position] buy position
         * @property {number|null} [price] buy price
         */

        /**
         * Constructs a new buy.
         * @memberof game
         * @classdesc Represents a buy.
         * @implements Ibuy
         * @constructor
         * @param {game.Ibuy=} [properties] Properties to set
         */
        function buy(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * buy playerUid.
         * @member {string} playerUid
         * @memberof game.buy
         * @instance
         */
        buy.prototype.playerUid = "";

        /**
         * buy position.
         * @member {number} position
         * @memberof game.buy
         * @instance
         */
        buy.prototype.position = 0;

        /**
         * buy price.
         * @member {number} price
         * @memberof game.buy
         * @instance
         */
        buy.prototype.price = 0;

        /**
         * Creates a new buy instance using the specified properties.
         * @function create
         * @memberof game.buy
         * @static
         * @param {game.Ibuy=} [properties] Properties to set
         * @returns {game.buy} buy instance
         */
        buy.create = function create(properties) {
            return new buy(properties);
        };

        /**
         * Encodes the specified buy message. Does not implicitly {@link game.buy.verify|verify} messages.
         * @function encode
         * @memberof game.buy
         * @static
         * @param {game.Ibuy} message buy message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        buy.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.playerUid != null && Object.hasOwnProperty.call(message, "playerUid"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.playerUid);
            if (message.position != null && Object.hasOwnProperty.call(message, "position"))
                writer.uint32(/* id 2, wireType 0 =*/16).int32(message.position);
            if (message.price != null && Object.hasOwnProperty.call(message, "price"))
                writer.uint32(/* id 3, wireType 0 =*/24).int32(message.price);
            return writer;
        };

        /**
         * Encodes the specified buy message, length delimited. Does not implicitly {@link game.buy.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.buy
         * @static
         * @param {game.Ibuy} message buy message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        buy.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a buy message from the specified reader or buffer.
         * @function decode
         * @memberof game.buy
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.buy} buy
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        buy.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.buy();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.playerUid = reader.string();
                        break;
                    }
                case 2: {
                        message.position = reader.int32();
                        break;
                    }
                case 3: {
                        message.price = reader.int32();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a buy message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.buy
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.buy} buy
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        buy.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a buy message.
         * @function verify
         * @memberof game.buy
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        buy.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.playerUid != null && message.hasOwnProperty("playerUid"))
                if (!$util.isString(message.playerUid))
                    return "playerUid: string expected";
            if (message.position != null && message.hasOwnProperty("position"))
                if (!$util.isInteger(message.position))
                    return "position: integer expected";
            if (message.price != null && message.hasOwnProperty("price"))
                if (!$util.isInteger(message.price))
                    return "price: integer expected";
            return null;
        };

        /**
         * Creates a buy message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.buy
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.buy} buy
         */
        buy.fromObject = function fromObject(object) {
            if (object instanceof $root.game.buy)
                return object;
            let message = new $root.game.buy();
            if (object.playerUid != null)
                message.playerUid = String(object.playerUid);
            if (object.position != null)
                message.position = object.position | 0;
            if (object.price != null)
                message.price = object.price | 0;
            return message;
        };

        /**
         * Creates a plain object from a buy message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.buy
         * @static
         * @param {game.buy} message buy
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        buy.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.playerUid = "";
                object.position = 0;
                object.price = 0;
            }
            if (message.playerUid != null && message.hasOwnProperty("playerUid"))
                object.playerUid = message.playerUid;
            if (message.position != null && message.hasOwnProperty("position"))
                object.position = message.position;
            if (message.price != null && message.hasOwnProperty("price"))
                object.price = message.price;
            return object;
        };

        /**
         * Converts this buy to JSON.
         * @function toJSON
         * @memberof game.buy
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        buy.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for buy
         * @function getTypeUrl
         * @memberof game.buy
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        buy.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.buy";
        };

        return buy;
    })();

    game.specialCardResponse = (function() {

        /**
         * Properties of a specialCardResponse.
         * @memberof game
         * @interface IspecialCardResponse
         * @property {string|null} [cardId] specialCardResponse cardId
         * @property {string|null} [title] specialCardResponse title
         * @property {number|null} [position] specialCardResponse position
         */

        /**
         * Constructs a new specialCardResponse.
         * @memberof game
         * @classdesc Represents a specialCardResponse.
         * @implements IspecialCardResponse
         * @constructor
         * @param {game.IspecialCardResponse=} [properties] Properties to set
         */
        function specialCardResponse(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * specialCardResponse cardId.
         * @member {string} cardId
         * @memberof game.specialCardResponse
         * @instance
         */
        specialCardResponse.prototype.cardId = "";

        /**
         * specialCardResponse title.
         * @member {string} title
         * @memberof game.specialCardResponse
         * @instance
         */
        specialCardResponse.prototype.title = "";

        /**
         * specialCardResponse position.
         * @member {number} position
         * @memberof game.specialCardResponse
         * @instance
         */
        specialCardResponse.prototype.position = 0;

        /**
         * Creates a new specialCardResponse instance using the specified properties.
         * @function create
         * @memberof game.specialCardResponse
         * @static
         * @param {game.IspecialCardResponse=} [properties] Properties to set
         * @returns {game.specialCardResponse} specialCardResponse instance
         */
        specialCardResponse.create = function create(properties) {
            return new specialCardResponse(properties);
        };

        /**
         * Encodes the specified specialCardResponse message. Does not implicitly {@link game.specialCardResponse.verify|verify} messages.
         * @function encode
         * @memberof game.specialCardResponse
         * @static
         * @param {game.IspecialCardResponse} message specialCardResponse message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        specialCardResponse.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.cardId != null && Object.hasOwnProperty.call(message, "cardId"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.cardId);
            if (message.title != null && Object.hasOwnProperty.call(message, "title"))
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.title);
            if (message.position != null && Object.hasOwnProperty.call(message, "position"))
                writer.uint32(/* id 3, wireType 0 =*/24).int32(message.position);
            return writer;
        };

        /**
         * Encodes the specified specialCardResponse message, length delimited. Does not implicitly {@link game.specialCardResponse.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.specialCardResponse
         * @static
         * @param {game.IspecialCardResponse} message specialCardResponse message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        specialCardResponse.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a specialCardResponse message from the specified reader or buffer.
         * @function decode
         * @memberof game.specialCardResponse
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.specialCardResponse} specialCardResponse
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        specialCardResponse.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.specialCardResponse();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.cardId = reader.string();
                        break;
                    }
                case 2: {
                        message.title = reader.string();
                        break;
                    }
                case 3: {
                        message.position = reader.int32();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a specialCardResponse message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.specialCardResponse
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.specialCardResponse} specialCardResponse
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        specialCardResponse.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a specialCardResponse message.
         * @function verify
         * @memberof game.specialCardResponse
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        specialCardResponse.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.cardId != null && message.hasOwnProperty("cardId"))
                if (!$util.isString(message.cardId))
                    return "cardId: string expected";
            if (message.title != null && message.hasOwnProperty("title"))
                if (!$util.isString(message.title))
                    return "title: string expected";
            if (message.position != null && message.hasOwnProperty("position"))
                if (!$util.isInteger(message.position))
                    return "position: integer expected";
            return null;
        };

        /**
         * Creates a specialCardResponse message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.specialCardResponse
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.specialCardResponse} specialCardResponse
         */
        specialCardResponse.fromObject = function fromObject(object) {
            if (object instanceof $root.game.specialCardResponse)
                return object;
            let message = new $root.game.specialCardResponse();
            if (object.cardId != null)
                message.cardId = String(object.cardId);
            if (object.title != null)
                message.title = String(object.title);
            if (object.position != null)
                message.position = object.position | 0;
            return message;
        };

        /**
         * Creates a plain object from a specialCardResponse message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.specialCardResponse
         * @static
         * @param {game.specialCardResponse} message specialCardResponse
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        specialCardResponse.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.cardId = "";
                object.title = "";
                object.position = 0;
            }
            if (message.cardId != null && message.hasOwnProperty("cardId"))
                object.cardId = message.cardId;
            if (message.title != null && message.hasOwnProperty("title"))
                object.title = message.title;
            if (message.position != null && message.hasOwnProperty("position"))
                object.position = message.position;
            return object;
        };

        /**
         * Converts this specialCardResponse to JSON.
         * @function toJSON
         * @memberof game.specialCardResponse
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        specialCardResponse.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for specialCardResponse
         * @function getTypeUrl
         * @memberof game.specialCardResponse
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        specialCardResponse.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.specialCardResponse";
        };

        return specialCardResponse;
    })();

    game.moneyChange = (function() {

        /**
         * Properties of a moneyChange.
         * @memberof game
         * @interface ImoneyChange
         * @property {string|null} [playerUid] moneyChange playerUid
         * @property {number|null} [money] moneyChange money
         */

        /**
         * Constructs a new moneyChange.
         * @memberof game
         * @classdesc Represents a moneyChange.
         * @implements ImoneyChange
         * @constructor
         * @param {game.ImoneyChange=} [properties] Properties to set
         */
        function moneyChange(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * moneyChange playerUid.
         * @member {string} playerUid
         * @memberof game.moneyChange
         * @instance
         */
        moneyChange.prototype.playerUid = "";

        /**
         * moneyChange money.
         * @member {number} money
         * @memberof game.moneyChange
         * @instance
         */
        moneyChange.prototype.money = 0;

        /**
         * Creates a new moneyChange instance using the specified properties.
         * @function create
         * @memberof game.moneyChange
         * @static
         * @param {game.ImoneyChange=} [properties] Properties to set
         * @returns {game.moneyChange} moneyChange instance
         */
        moneyChange.create = function create(properties) {
            return new moneyChange(properties);
        };

        /**
         * Encodes the specified moneyChange message. Does not implicitly {@link game.moneyChange.verify|verify} messages.
         * @function encode
         * @memberof game.moneyChange
         * @static
         * @param {game.ImoneyChange} message moneyChange message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        moneyChange.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.playerUid != null && Object.hasOwnProperty.call(message, "playerUid"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.playerUid);
            if (message.money != null && Object.hasOwnProperty.call(message, "money"))
                writer.uint32(/* id 2, wireType 0 =*/16).int32(message.money);
            return writer;
        };

        /**
         * Encodes the specified moneyChange message, length delimited. Does not implicitly {@link game.moneyChange.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.moneyChange
         * @static
         * @param {game.ImoneyChange} message moneyChange message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        moneyChange.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a moneyChange message from the specified reader or buffer.
         * @function decode
         * @memberof game.moneyChange
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.moneyChange} moneyChange
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        moneyChange.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.moneyChange();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.playerUid = reader.string();
                        break;
                    }
                case 2: {
                        message.money = reader.int32();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a moneyChange message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.moneyChange
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.moneyChange} moneyChange
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        moneyChange.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a moneyChange message.
         * @function verify
         * @memberof game.moneyChange
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        moneyChange.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.playerUid != null && message.hasOwnProperty("playerUid"))
                if (!$util.isString(message.playerUid))
                    return "playerUid: string expected";
            if (message.money != null && message.hasOwnProperty("money"))
                if (!$util.isInteger(message.money))
                    return "money: integer expected";
            return null;
        };

        /**
         * Creates a moneyChange message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.moneyChange
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.moneyChange} moneyChange
         */
        moneyChange.fromObject = function fromObject(object) {
            if (object instanceof $root.game.moneyChange)
                return object;
            let message = new $root.game.moneyChange();
            if (object.playerUid != null)
                message.playerUid = String(object.playerUid);
            if (object.money != null)
                message.money = object.money | 0;
            return message;
        };

        /**
         * Creates a plain object from a moneyChange message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.moneyChange
         * @static
         * @param {game.moneyChange} message moneyChange
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        moneyChange.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.playerUid = "";
                object.money = 0;
            }
            if (message.playerUid != null && message.hasOwnProperty("playerUid"))
                object.playerUid = message.playerUid;
            if (message.money != null && message.hasOwnProperty("money"))
                object.money = message.money;
            return object;
        };

        /**
         * Converts this moneyChange to JSON.
         * @function toJSON
         * @memberof game.moneyChange
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        moneyChange.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for moneyChange
         * @function getTypeUrl
         * @memberof game.moneyChange
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        moneyChange.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.moneyChange";
        };

        return moneyChange;
    })();

    game.rentDeduction = (function() {

        /**
         * Properties of a rentDeduction.
         * @memberof game
         * @interface IrentDeduction
         * @property {string|null} [ownerUid] rentDeduction ownerUid
         * @property {string|null} [playerUid] rentDeduction playerUid
         * @property {number|null} [rentDeduction] rentDeduction rentDeduction
         */

        /**
         * Constructs a new rentDeduction.
         * @memberof game
         * @classdesc Represents a rentDeduction.
         * @implements IrentDeduction
         * @constructor
         * @param {game.IrentDeduction=} [properties] Properties to set
         */
        function rentDeduction(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * rentDeduction ownerUid.
         * @member {string} ownerUid
         * @memberof game.rentDeduction
         * @instance
         */
        rentDeduction.prototype.ownerUid = "";

        /**
         * rentDeduction playerUid.
         * @member {string} playerUid
         * @memberof game.rentDeduction
         * @instance
         */
        rentDeduction.prototype.playerUid = "";

        /**
         * rentDeduction rentDeduction.
         * @member {number} rentDeduction
         * @memberof game.rentDeduction
         * @instance
         */
        rentDeduction.prototype.rentDeduction = 0;

        /**
         * Creates a new rentDeduction instance using the specified properties.
         * @function create
         * @memberof game.rentDeduction
         * @static
         * @param {game.IrentDeduction=} [properties] Properties to set
         * @returns {game.rentDeduction} rentDeduction instance
         */
        rentDeduction.create = function create(properties) {
            return new rentDeduction(properties);
        };

        /**
         * Encodes the specified rentDeduction message. Does not implicitly {@link game.rentDeduction.verify|verify} messages.
         * @function encode
         * @memberof game.rentDeduction
         * @static
         * @param {game.IrentDeduction} message rentDeduction message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        rentDeduction.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.ownerUid != null && Object.hasOwnProperty.call(message, "ownerUid"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.ownerUid);
            if (message.playerUid != null && Object.hasOwnProperty.call(message, "playerUid"))
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.playerUid);
            if (message.rentDeduction != null && Object.hasOwnProperty.call(message, "rentDeduction"))
                writer.uint32(/* id 3, wireType 0 =*/24).int32(message.rentDeduction);
            return writer;
        };

        /**
         * Encodes the specified rentDeduction message, length delimited. Does not implicitly {@link game.rentDeduction.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.rentDeduction
         * @static
         * @param {game.IrentDeduction} message rentDeduction message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        rentDeduction.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a rentDeduction message from the specified reader or buffer.
         * @function decode
         * @memberof game.rentDeduction
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.rentDeduction} rentDeduction
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        rentDeduction.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.rentDeduction();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.ownerUid = reader.string();
                        break;
                    }
                case 2: {
                        message.playerUid = reader.string();
                        break;
                    }
                case 3: {
                        message.rentDeduction = reader.int32();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a rentDeduction message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.rentDeduction
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.rentDeduction} rentDeduction
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        rentDeduction.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a rentDeduction message.
         * @function verify
         * @memberof game.rentDeduction
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        rentDeduction.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.ownerUid != null && message.hasOwnProperty("ownerUid"))
                if (!$util.isString(message.ownerUid))
                    return "ownerUid: string expected";
            if (message.playerUid != null && message.hasOwnProperty("playerUid"))
                if (!$util.isString(message.playerUid))
                    return "playerUid: string expected";
            if (message.rentDeduction != null && message.hasOwnProperty("rentDeduction"))
                if (!$util.isInteger(message.rentDeduction))
                    return "rentDeduction: integer expected";
            return null;
        };

        /**
         * Creates a rentDeduction message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.rentDeduction
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.rentDeduction} rentDeduction
         */
        rentDeduction.fromObject = function fromObject(object) {
            if (object instanceof $root.game.rentDeduction)
                return object;
            let message = new $root.game.rentDeduction();
            if (object.ownerUid != null)
                message.ownerUid = String(object.ownerUid);
            if (object.playerUid != null)
                message.playerUid = String(object.playerUid);
            if (object.rentDeduction != null)
                message.rentDeduction = object.rentDeduction | 0;
            return message;
        };

        /**
         * Creates a plain object from a rentDeduction message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.rentDeduction
         * @static
         * @param {game.rentDeduction} message rentDeduction
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        rentDeduction.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.ownerUid = "";
                object.playerUid = "";
                object.rentDeduction = 0;
            }
            if (message.ownerUid != null && message.hasOwnProperty("ownerUid"))
                object.ownerUid = message.ownerUid;
            if (message.playerUid != null && message.hasOwnProperty("playerUid"))
                object.playerUid = message.playerUid;
            if (message.rentDeduction != null && message.hasOwnProperty("rentDeduction"))
                object.rentDeduction = message.rentDeduction;
            return object;
        };

        /**
         * Converts this rentDeduction to JSON.
         * @function toJSON
         * @memberof game.rentDeduction
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        rentDeduction.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for rentDeduction
         * @function getTypeUrl
         * @memberof game.rentDeduction
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        rentDeduction.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.rentDeduction";
        };

        return rentDeduction;
    })();

    game.bankruptcy = (function() {

        /**
         * Properties of a bankruptcy.
         * @memberof game
         * @interface Ibankruptcy
         * @property {string|null} [playerUid] bankruptcy playerUid
         * @property {boolean|null} [isBankrupt] bankruptcy isBankrupt
         * @property {string|null} [winner] bankruptcy winner
         */

        /**
         * Constructs a new bankruptcy.
         * @memberof game
         * @classdesc Represents a bankruptcy.
         * @implements Ibankruptcy
         * @constructor
         * @param {game.Ibankruptcy=} [properties] Properties to set
         */
        function bankruptcy(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * bankruptcy playerUid.
         * @member {string} playerUid
         * @memberof game.bankruptcy
         * @instance
         */
        bankruptcy.prototype.playerUid = "";

        /**
         * bankruptcy isBankrupt.
         * @member {boolean} isBankrupt
         * @memberof game.bankruptcy
         * @instance
         */
        bankruptcy.prototype.isBankrupt = false;

        /**
         * bankruptcy winner.
         * @member {string} winner
         * @memberof game.bankruptcy
         * @instance
         */
        bankruptcy.prototype.winner = "";

        /**
         * Creates a new bankruptcy instance using the specified properties.
         * @function create
         * @memberof game.bankruptcy
         * @static
         * @param {game.Ibankruptcy=} [properties] Properties to set
         * @returns {game.bankruptcy} bankruptcy instance
         */
        bankruptcy.create = function create(properties) {
            return new bankruptcy(properties);
        };

        /**
         * Encodes the specified bankruptcy message. Does not implicitly {@link game.bankruptcy.verify|verify} messages.
         * @function encode
         * @memberof game.bankruptcy
         * @static
         * @param {game.Ibankruptcy} message bankruptcy message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        bankruptcy.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.playerUid != null && Object.hasOwnProperty.call(message, "playerUid"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.playerUid);
            if (message.isBankrupt != null && Object.hasOwnProperty.call(message, "isBankrupt"))
                writer.uint32(/* id 2, wireType 0 =*/16).bool(message.isBankrupt);
            if (message.winner != null && Object.hasOwnProperty.call(message, "winner"))
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.winner);
            return writer;
        };

        /**
         * Encodes the specified bankruptcy message, length delimited. Does not implicitly {@link game.bankruptcy.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.bankruptcy
         * @static
         * @param {game.Ibankruptcy} message bankruptcy message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        bankruptcy.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a bankruptcy message from the specified reader or buffer.
         * @function decode
         * @memberof game.bankruptcy
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.bankruptcy} bankruptcy
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        bankruptcy.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.bankruptcy();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.playerUid = reader.string();
                        break;
                    }
                case 2: {
                        message.isBankrupt = reader.bool();
                        break;
                    }
                case 3: {
                        message.winner = reader.string();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a bankruptcy message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.bankruptcy
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.bankruptcy} bankruptcy
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        bankruptcy.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a bankruptcy message.
         * @function verify
         * @memberof game.bankruptcy
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        bankruptcy.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.playerUid != null && message.hasOwnProperty("playerUid"))
                if (!$util.isString(message.playerUid))
                    return "playerUid: string expected";
            if (message.isBankrupt != null && message.hasOwnProperty("isBankrupt"))
                if (typeof message.isBankrupt !== "boolean")
                    return "isBankrupt: boolean expected";
            if (message.winner != null && message.hasOwnProperty("winner"))
                if (!$util.isString(message.winner))
                    return "winner: string expected";
            return null;
        };

        /**
         * Creates a bankruptcy message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.bankruptcy
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.bankruptcy} bankruptcy
         */
        bankruptcy.fromObject = function fromObject(object) {
            if (object instanceof $root.game.bankruptcy)
                return object;
            let message = new $root.game.bankruptcy();
            if (object.playerUid != null)
                message.playerUid = String(object.playerUid);
            if (object.isBankrupt != null)
                message.isBankrupt = Boolean(object.isBankrupt);
            if (object.winner != null)
                message.winner = String(object.winner);
            return message;
        };

        /**
         * Creates a plain object from a bankruptcy message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.bankruptcy
         * @static
         * @param {game.bankruptcy} message bankruptcy
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        bankruptcy.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.playerUid = "";
                object.isBankrupt = false;
                object.winner = "";
            }
            if (message.playerUid != null && message.hasOwnProperty("playerUid"))
                object.playerUid = message.playerUid;
            if (message.isBankrupt != null && message.hasOwnProperty("isBankrupt"))
                object.isBankrupt = message.isBankrupt;
            if (message.winner != null && message.hasOwnProperty("winner"))
                object.winner = message.winner;
            return object;
        };

        /**
         * Converts this bankruptcy to JSON.
         * @function toJSON
         * @memberof game.bankruptcy
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        bankruptcy.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for bankruptcy
         * @function getTypeUrl
         * @memberof game.bankruptcy
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        bankruptcy.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.bankruptcy";
        };

        return bankruptcy;
    })();

    game.positionUpdate = (function() {

        /**
         * Properties of a positionUpdate.
         * @memberof game
         * @interface IpositionUpdate
         * @property {string|null} [playerUid] positionUpdate playerUid
         * @property {number|null} [position] positionUpdate position
         * @property {game.IrentDeduction|null} [rentDeduction] positionUpdate rentDeduction
         * @property {boolean|null} [jailTriggered] positionUpdate jailTriggered
         * @property {game.IjailAggregate|null} [jailAggregate] positionUpdate jailAggregate
         * @property {game.ImoneyChange|null} [moneyChange] positionUpdate moneyChange
         * @property {boolean|null} [doubleTriggered] positionUpdate doubleTriggered
         */

        /**
         * Constructs a new positionUpdate.
         * @memberof game
         * @classdesc Represents a positionUpdate.
         * @implements IpositionUpdate
         * @constructor
         * @param {game.IpositionUpdate=} [properties] Properties to set
         */
        function positionUpdate(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * positionUpdate playerUid.
         * @member {string} playerUid
         * @memberof game.positionUpdate
         * @instance
         */
        positionUpdate.prototype.playerUid = "";

        /**
         * positionUpdate position.
         * @member {number} position
         * @memberof game.positionUpdate
         * @instance
         */
        positionUpdate.prototype.position = 0;

        /**
         * positionUpdate rentDeduction.
         * @member {game.IrentDeduction|null|undefined} rentDeduction
         * @memberof game.positionUpdate
         * @instance
         */
        positionUpdate.prototype.rentDeduction = null;

        /**
         * positionUpdate jailTriggered.
         * @member {boolean} jailTriggered
         * @memberof game.positionUpdate
         * @instance
         */
        positionUpdate.prototype.jailTriggered = false;

        /**
         * positionUpdate jailAggregate.
         * @member {game.IjailAggregate|null|undefined} jailAggregate
         * @memberof game.positionUpdate
         * @instance
         */
        positionUpdate.prototype.jailAggregate = null;

        /**
         * positionUpdate moneyChange.
         * @member {game.ImoneyChange|null|undefined} moneyChange
         * @memberof game.positionUpdate
         * @instance
         */
        positionUpdate.prototype.moneyChange = null;

        /**
         * positionUpdate doubleTriggered.
         * @member {boolean} doubleTriggered
         * @memberof game.positionUpdate
         * @instance
         */
        positionUpdate.prototype.doubleTriggered = false;

        /**
         * Creates a new positionUpdate instance using the specified properties.
         * @function create
         * @memberof game.positionUpdate
         * @static
         * @param {game.IpositionUpdate=} [properties] Properties to set
         * @returns {game.positionUpdate} positionUpdate instance
         */
        positionUpdate.create = function create(properties) {
            return new positionUpdate(properties);
        };

        /**
         * Encodes the specified positionUpdate message. Does not implicitly {@link game.positionUpdate.verify|verify} messages.
         * @function encode
         * @memberof game.positionUpdate
         * @static
         * @param {game.IpositionUpdate} message positionUpdate message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        positionUpdate.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.playerUid != null && Object.hasOwnProperty.call(message, "playerUid"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.playerUid);
            if (message.position != null && Object.hasOwnProperty.call(message, "position"))
                writer.uint32(/* id 2, wireType 0 =*/16).int32(message.position);
            if (message.rentDeduction != null && Object.hasOwnProperty.call(message, "rentDeduction"))
                $root.game.rentDeduction.encode(message.rentDeduction, writer.uint32(/* id 3, wireType 2 =*/26).fork()).ldelim();
            if (message.jailTriggered != null && Object.hasOwnProperty.call(message, "jailTriggered"))
                writer.uint32(/* id 4, wireType 0 =*/32).bool(message.jailTriggered);
            if (message.jailAggregate != null && Object.hasOwnProperty.call(message, "jailAggregate"))
                $root.game.jailAggregate.encode(message.jailAggregate, writer.uint32(/* id 5, wireType 2 =*/42).fork()).ldelim();
            if (message.moneyChange != null && Object.hasOwnProperty.call(message, "moneyChange"))
                $root.game.moneyChange.encode(message.moneyChange, writer.uint32(/* id 6, wireType 2 =*/50).fork()).ldelim();
            if (message.doubleTriggered != null && Object.hasOwnProperty.call(message, "doubleTriggered"))
                writer.uint32(/* id 7, wireType 0 =*/56).bool(message.doubleTriggered);
            return writer;
        };

        /**
         * Encodes the specified positionUpdate message, length delimited. Does not implicitly {@link game.positionUpdate.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.positionUpdate
         * @static
         * @param {game.IpositionUpdate} message positionUpdate message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        positionUpdate.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a positionUpdate message from the specified reader or buffer.
         * @function decode
         * @memberof game.positionUpdate
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.positionUpdate} positionUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        positionUpdate.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.positionUpdate();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.playerUid = reader.string();
                        break;
                    }
                case 2: {
                        message.position = reader.int32();
                        break;
                    }
                case 3: {
                        message.rentDeduction = $root.game.rentDeduction.decode(reader, reader.uint32());
                        break;
                    }
                case 4: {
                        message.jailTriggered = reader.bool();
                        break;
                    }
                case 5: {
                        message.jailAggregate = $root.game.jailAggregate.decode(reader, reader.uint32());
                        break;
                    }
                case 6: {
                        message.moneyChange = $root.game.moneyChange.decode(reader, reader.uint32());
                        break;
                    }
                case 7: {
                        message.doubleTriggered = reader.bool();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a positionUpdate message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.positionUpdate
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.positionUpdate} positionUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        positionUpdate.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a positionUpdate message.
         * @function verify
         * @memberof game.positionUpdate
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        positionUpdate.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.playerUid != null && message.hasOwnProperty("playerUid"))
                if (!$util.isString(message.playerUid))
                    return "playerUid: string expected";
            if (message.position != null && message.hasOwnProperty("position"))
                if (!$util.isInteger(message.position))
                    return "position: integer expected";
            if (message.rentDeduction != null && message.hasOwnProperty("rentDeduction")) {
                let error = $root.game.rentDeduction.verify(message.rentDeduction);
                if (error)
                    return "rentDeduction." + error;
            }
            if (message.jailTriggered != null && message.hasOwnProperty("jailTriggered"))
                if (typeof message.jailTriggered !== "boolean")
                    return "jailTriggered: boolean expected";
            if (message.jailAggregate != null && message.hasOwnProperty("jailAggregate")) {
                let error = $root.game.jailAggregate.verify(message.jailAggregate);
                if (error)
                    return "jailAggregate." + error;
            }
            if (message.moneyChange != null && message.hasOwnProperty("moneyChange")) {
                let error = $root.game.moneyChange.verify(message.moneyChange);
                if (error)
                    return "moneyChange." + error;
            }
            if (message.doubleTriggered != null && message.hasOwnProperty("doubleTriggered"))
                if (typeof message.doubleTriggered !== "boolean")
                    return "doubleTriggered: boolean expected";
            return null;
        };

        /**
         * Creates a positionUpdate message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.positionUpdate
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.positionUpdate} positionUpdate
         */
        positionUpdate.fromObject = function fromObject(object) {
            if (object instanceof $root.game.positionUpdate)
                return object;
            let message = new $root.game.positionUpdate();
            if (object.playerUid != null)
                message.playerUid = String(object.playerUid);
            if (object.position != null)
                message.position = object.position | 0;
            if (object.rentDeduction != null) {
                if (typeof object.rentDeduction !== "object")
                    throw TypeError(".game.positionUpdate.rentDeduction: object expected");
                message.rentDeduction = $root.game.rentDeduction.fromObject(object.rentDeduction);
            }
            if (object.jailTriggered != null)
                message.jailTriggered = Boolean(object.jailTriggered);
            if (object.jailAggregate != null) {
                if (typeof object.jailAggregate !== "object")
                    throw TypeError(".game.positionUpdate.jailAggregate: object expected");
                message.jailAggregate = $root.game.jailAggregate.fromObject(object.jailAggregate);
            }
            if (object.moneyChange != null) {
                if (typeof object.moneyChange !== "object")
                    throw TypeError(".game.positionUpdate.moneyChange: object expected");
                message.moneyChange = $root.game.moneyChange.fromObject(object.moneyChange);
            }
            if (object.doubleTriggered != null)
                message.doubleTriggered = Boolean(object.doubleTriggered);
            return message;
        };

        /**
         * Creates a plain object from a positionUpdate message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.positionUpdate
         * @static
         * @param {game.positionUpdate} message positionUpdate
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        positionUpdate.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.playerUid = "";
                object.position = 0;
                object.rentDeduction = null;
                object.jailTriggered = false;
                object.jailAggregate = null;
                object.moneyChange = null;
                object.doubleTriggered = false;
            }
            if (message.playerUid != null && message.hasOwnProperty("playerUid"))
                object.playerUid = message.playerUid;
            if (message.position != null && message.hasOwnProperty("position"))
                object.position = message.position;
            if (message.rentDeduction != null && message.hasOwnProperty("rentDeduction"))
                object.rentDeduction = $root.game.rentDeduction.toObject(message.rentDeduction, options);
            if (message.jailTriggered != null && message.hasOwnProperty("jailTriggered"))
                object.jailTriggered = message.jailTriggered;
            if (message.jailAggregate != null && message.hasOwnProperty("jailAggregate"))
                object.jailAggregate = $root.game.jailAggregate.toObject(message.jailAggregate, options);
            if (message.moneyChange != null && message.hasOwnProperty("moneyChange"))
                object.moneyChange = $root.game.moneyChange.toObject(message.moneyChange, options);
            if (message.doubleTriggered != null && message.hasOwnProperty("doubleTriggered"))
                object.doubleTriggered = message.doubleTriggered;
            return object;
        };

        /**
         * Converts this positionUpdate to JSON.
         * @function toJSON
         * @memberof game.positionUpdate
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        positionUpdate.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for positionUpdate
         * @function getTypeUrl
         * @memberof game.positionUpdate
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        positionUpdate.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.positionUpdate";
        };

        return positionUpdate;
    })();

    game.auction = (function() {

        /**
         * Properties of an auction.
         * @memberof game
         * @interface Iauction
         * @property {string|null} [playerUid] auction playerUid
         * @property {number|null} [bid] auction bid
         * @property {number|null} [bidPosition] auction bidPosition
         * @property {string|null} [winnerId] auction winnerId
         */

        /**
         * Constructs a new auction.
         * @memberof game
         * @classdesc Represents an auction.
         * @implements Iauction
         * @constructor
         * @param {game.Iauction=} [properties] Properties to set
         */
        function auction(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * auction playerUid.
         * @member {string} playerUid
         * @memberof game.auction
         * @instance
         */
        auction.prototype.playerUid = "";

        /**
         * auction bid.
         * @member {number} bid
         * @memberof game.auction
         * @instance
         */
        auction.prototype.bid = 0;

        /**
         * auction bidPosition.
         * @member {number} bidPosition
         * @memberof game.auction
         * @instance
         */
        auction.prototype.bidPosition = 0;

        /**
         * auction winnerId.
         * @member {string} winnerId
         * @memberof game.auction
         * @instance
         */
        auction.prototype.winnerId = "";

        /**
         * Creates a new auction instance using the specified properties.
         * @function create
         * @memberof game.auction
         * @static
         * @param {game.Iauction=} [properties] Properties to set
         * @returns {game.auction} auction instance
         */
        auction.create = function create(properties) {
            return new auction(properties);
        };

        /**
         * Encodes the specified auction message. Does not implicitly {@link game.auction.verify|verify} messages.
         * @function encode
         * @memberof game.auction
         * @static
         * @param {game.Iauction} message auction message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        auction.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.playerUid != null && Object.hasOwnProperty.call(message, "playerUid"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.playerUid);
            if (message.bid != null && Object.hasOwnProperty.call(message, "bid"))
                writer.uint32(/* id 2, wireType 0 =*/16).int32(message.bid);
            if (message.bidPosition != null && Object.hasOwnProperty.call(message, "bidPosition"))
                writer.uint32(/* id 3, wireType 0 =*/24).int32(message.bidPosition);
            if (message.winnerId != null && Object.hasOwnProperty.call(message, "winnerId"))
                writer.uint32(/* id 4, wireType 2 =*/34).string(message.winnerId);
            return writer;
        };

        /**
         * Encodes the specified auction message, length delimited. Does not implicitly {@link game.auction.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.auction
         * @static
         * @param {game.Iauction} message auction message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        auction.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes an auction message from the specified reader or buffer.
         * @function decode
         * @memberof game.auction
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.auction} auction
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        auction.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.auction();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.playerUid = reader.string();
                        break;
                    }
                case 2: {
                        message.bid = reader.int32();
                        break;
                    }
                case 3: {
                        message.bidPosition = reader.int32();
                        break;
                    }
                case 4: {
                        message.winnerId = reader.string();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes an auction message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.auction
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.auction} auction
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        auction.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies an auction message.
         * @function verify
         * @memberof game.auction
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        auction.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.playerUid != null && message.hasOwnProperty("playerUid"))
                if (!$util.isString(message.playerUid))
                    return "playerUid: string expected";
            if (message.bid != null && message.hasOwnProperty("bid"))
                if (!$util.isInteger(message.bid))
                    return "bid: integer expected";
            if (message.bidPosition != null && message.hasOwnProperty("bidPosition"))
                if (!$util.isInteger(message.bidPosition))
                    return "bidPosition: integer expected";
            if (message.winnerId != null && message.hasOwnProperty("winnerId"))
                if (!$util.isString(message.winnerId))
                    return "winnerId: string expected";
            return null;
        };

        /**
         * Creates an auction message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.auction
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.auction} auction
         */
        auction.fromObject = function fromObject(object) {
            if (object instanceof $root.game.auction)
                return object;
            let message = new $root.game.auction();
            if (object.playerUid != null)
                message.playerUid = String(object.playerUid);
            if (object.bid != null)
                message.bid = object.bid | 0;
            if (object.bidPosition != null)
                message.bidPosition = object.bidPosition | 0;
            if (object.winnerId != null)
                message.winnerId = String(object.winnerId);
            return message;
        };

        /**
         * Creates a plain object from an auction message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.auction
         * @static
         * @param {game.auction} message auction
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        auction.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.playerUid = "";
                object.bid = 0;
                object.bidPosition = 0;
                object.winnerId = "";
            }
            if (message.playerUid != null && message.hasOwnProperty("playerUid"))
                object.playerUid = message.playerUid;
            if (message.bid != null && message.hasOwnProperty("bid"))
                object.bid = message.bid;
            if (message.bidPosition != null && message.hasOwnProperty("bidPosition"))
                object.bidPosition = message.bidPosition;
            if (message.winnerId != null && message.hasOwnProperty("winnerId"))
                object.winnerId = message.winnerId;
            return object;
        };

        /**
         * Converts this auction to JSON.
         * @function toJSON
         * @memberof game.auction
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        auction.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for auction
         * @function getTypeUrl
         * @memberof game.auction
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        auction.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.auction";
        };

        return auction;
    })();

    game.multiLevelUpdate = (function() {

        /**
         * Properties of a multiLevelUpdate.
         * @memberof game
         * @interface ImultiLevelUpdate
         * @property {Array.<game.Ilevel>|null} [levelUpdates] multiLevelUpdate levelUpdates
         * @property {game.ImoneyChange|null} [moneyChange] multiLevelUpdate moneyChange
         */

        /**
         * Constructs a new multiLevelUpdate.
         * @memberof game
         * @classdesc Represents a multiLevelUpdate.
         * @implements ImultiLevelUpdate
         * @constructor
         * @param {game.ImultiLevelUpdate=} [properties] Properties to set
         */
        function multiLevelUpdate(properties) {
            this.levelUpdates = [];
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * multiLevelUpdate levelUpdates.
         * @member {Array.<game.Ilevel>} levelUpdates
         * @memberof game.multiLevelUpdate
         * @instance
         */
        multiLevelUpdate.prototype.levelUpdates = $util.emptyArray;

        /**
         * multiLevelUpdate moneyChange.
         * @member {game.ImoneyChange|null|undefined} moneyChange
         * @memberof game.multiLevelUpdate
         * @instance
         */
        multiLevelUpdate.prototype.moneyChange = null;

        /**
         * Creates a new multiLevelUpdate instance using the specified properties.
         * @function create
         * @memberof game.multiLevelUpdate
         * @static
         * @param {game.ImultiLevelUpdate=} [properties] Properties to set
         * @returns {game.multiLevelUpdate} multiLevelUpdate instance
         */
        multiLevelUpdate.create = function create(properties) {
            return new multiLevelUpdate(properties);
        };

        /**
         * Encodes the specified multiLevelUpdate message. Does not implicitly {@link game.multiLevelUpdate.verify|verify} messages.
         * @function encode
         * @memberof game.multiLevelUpdate
         * @static
         * @param {game.ImultiLevelUpdate} message multiLevelUpdate message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        multiLevelUpdate.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.levelUpdates != null && message.levelUpdates.length)
                for (let i = 0; i < message.levelUpdates.length; ++i)
                    $root.game.level.encode(message.levelUpdates[i], writer.uint32(/* id 1, wireType 2 =*/10).fork()).ldelim();
            if (message.moneyChange != null && Object.hasOwnProperty.call(message, "moneyChange"))
                $root.game.moneyChange.encode(message.moneyChange, writer.uint32(/* id 2, wireType 2 =*/18).fork()).ldelim();
            return writer;
        };

        /**
         * Encodes the specified multiLevelUpdate message, length delimited. Does not implicitly {@link game.multiLevelUpdate.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.multiLevelUpdate
         * @static
         * @param {game.ImultiLevelUpdate} message multiLevelUpdate message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        multiLevelUpdate.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a multiLevelUpdate message from the specified reader or buffer.
         * @function decode
         * @memberof game.multiLevelUpdate
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.multiLevelUpdate} multiLevelUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        multiLevelUpdate.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.multiLevelUpdate();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        if (!(message.levelUpdates && message.levelUpdates.length))
                            message.levelUpdates = [];
                        message.levelUpdates.push($root.game.level.decode(reader, reader.uint32()));
                        break;
                    }
                case 2: {
                        message.moneyChange = $root.game.moneyChange.decode(reader, reader.uint32());
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a multiLevelUpdate message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.multiLevelUpdate
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.multiLevelUpdate} multiLevelUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        multiLevelUpdate.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a multiLevelUpdate message.
         * @function verify
         * @memberof game.multiLevelUpdate
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        multiLevelUpdate.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.levelUpdates != null && message.hasOwnProperty("levelUpdates")) {
                if (!Array.isArray(message.levelUpdates))
                    return "levelUpdates: array expected";
                for (let i = 0; i < message.levelUpdates.length; ++i) {
                    let error = $root.game.level.verify(message.levelUpdates[i]);
                    if (error)
                        return "levelUpdates." + error;
                }
            }
            if (message.moneyChange != null && message.hasOwnProperty("moneyChange")) {
                let error = $root.game.moneyChange.verify(message.moneyChange);
                if (error)
                    return "moneyChange." + error;
            }
            return null;
        };

        /**
         * Creates a multiLevelUpdate message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.multiLevelUpdate
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.multiLevelUpdate} multiLevelUpdate
         */
        multiLevelUpdate.fromObject = function fromObject(object) {
            if (object instanceof $root.game.multiLevelUpdate)
                return object;
            let message = new $root.game.multiLevelUpdate();
            if (object.levelUpdates) {
                if (!Array.isArray(object.levelUpdates))
                    throw TypeError(".game.multiLevelUpdate.levelUpdates: array expected");
                message.levelUpdates = [];
                for (let i = 0; i < object.levelUpdates.length; ++i) {
                    if (typeof object.levelUpdates[i] !== "object")
                        throw TypeError(".game.multiLevelUpdate.levelUpdates: object expected");
                    message.levelUpdates[i] = $root.game.level.fromObject(object.levelUpdates[i]);
                }
            }
            if (object.moneyChange != null) {
                if (typeof object.moneyChange !== "object")
                    throw TypeError(".game.multiLevelUpdate.moneyChange: object expected");
                message.moneyChange = $root.game.moneyChange.fromObject(object.moneyChange);
            }
            return message;
        };

        /**
         * Creates a plain object from a multiLevelUpdate message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.multiLevelUpdate
         * @static
         * @param {game.multiLevelUpdate} message multiLevelUpdate
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        multiLevelUpdate.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.arrays || options.defaults)
                object.levelUpdates = [];
            if (options.defaults)
                object.moneyChange = null;
            if (message.levelUpdates && message.levelUpdates.length) {
                object.levelUpdates = [];
                for (let j = 0; j < message.levelUpdates.length; ++j)
                    object.levelUpdates[j] = $root.game.level.toObject(message.levelUpdates[j], options);
            }
            if (message.moneyChange != null && message.hasOwnProperty("moneyChange"))
                object.moneyChange = $root.game.moneyChange.toObject(message.moneyChange, options);
            return object;
        };

        /**
         * Converts this multiLevelUpdate to JSON.
         * @function toJSON
         * @memberof game.multiLevelUpdate
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        multiLevelUpdate.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for multiLevelUpdate
         * @function getTypeUrl
         * @memberof game.multiLevelUpdate
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        multiLevelUpdate.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.multiLevelUpdate";
        };

        return multiLevelUpdate;
    })();

    game.Monopoly = (function() {

        /**
         * Properties of a Monopoly.
         * @memberof game
         * @interface IMonopoly
         * @property {string|null} [boardType] Monopoly boardType
         * @property {Array.<game.IPlayer>|null} [players] Monopoly players
         * @property {string|null} [currentPlayer] Monopoly currentPlayer
         * @property {string|null} [actionType] Monopoly actionType
         * @property {game.Ibuy|null} [buy] Monopoly buy
         * @property {game.IpositionUpdate|null} [positionUpdate] Monopoly positionUpdate
         * @property {game.Itrade|null} [trade] Monopoly trade
         * @property {game.ImoneyUpdate|null} [moneyUpdate] Monopoly moneyUpdate
         * @property {game.ICardUpdate|null} [cardUpdate] Monopoly cardUpdate
         * @property {game.IDicePair|null} [dicePair] Monopoly dicePair
         * @property {string|null} [currentStage] Monopoly currentStage
         * @property {game.Ilevel|null} [level] Monopoly level
         * @property {game.Iauction|null} [auction] Monopoly auction
         * @property {game.IspecialCardResponse|null} [specialCardResponse] Monopoly specialCardResponse
         * @property {game.Ibankruptcy|null} [bankruptcy] Monopoly bankruptcy
         * @property {string|null} [winner] Monopoly winner
         * @property {number|null} [doubleAggegateUpdate] Monopoly doubleAggegateUpdate
         * @property {game.ImultiPlayerMoneyUpdate|null} [multiPlayerMoneyUpdate] Monopoly multiPlayerMoneyUpdate
         * @property {game.ImultiLevelUpdate|null} [multiLevelUpdate] Monopoly multiLevelUpdate
         * @property {number|null} [vacationCash] Monopoly vacationCash
         */

        /**
         * Constructs a new Monopoly.
         * @memberof game
         * @classdesc Represents a Monopoly.
         * @implements IMonopoly
         * @constructor
         * @param {game.IMonopoly=} [properties] Properties to set
         */
        function Monopoly(properties) {
            this.players = [];
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * Monopoly boardType.
         * @member {string} boardType
         * @memberof game.Monopoly
         * @instance
         */
        Monopoly.prototype.boardType = "";

        /**
         * Monopoly players.
         * @member {Array.<game.IPlayer>} players
         * @memberof game.Monopoly
         * @instance
         */
        Monopoly.prototype.players = $util.emptyArray;

        /**
         * Monopoly currentPlayer.
         * @member {string} currentPlayer
         * @memberof game.Monopoly
         * @instance
         */
        Monopoly.prototype.currentPlayer = "";

        /**
         * Monopoly actionType.
         * @member {string} actionType
         * @memberof game.Monopoly
         * @instance
         */
        Monopoly.prototype.actionType = "";

        /**
         * Monopoly buy.
         * @member {game.Ibuy|null|undefined} buy
         * @memberof game.Monopoly
         * @instance
         */
        Monopoly.prototype.buy = null;

        /**
         * Monopoly positionUpdate.
         * @member {game.IpositionUpdate|null|undefined} positionUpdate
         * @memberof game.Monopoly
         * @instance
         */
        Monopoly.prototype.positionUpdate = null;

        /**
         * Monopoly trade.
         * @member {game.Itrade|null|undefined} trade
         * @memberof game.Monopoly
         * @instance
         */
        Monopoly.prototype.trade = null;

        /**
         * Monopoly moneyUpdate.
         * @member {game.ImoneyUpdate|null|undefined} moneyUpdate
         * @memberof game.Monopoly
         * @instance
         */
        Monopoly.prototype.moneyUpdate = null;

        /**
         * Monopoly cardUpdate.
         * @member {game.ICardUpdate|null|undefined} cardUpdate
         * @memberof game.Monopoly
         * @instance
         */
        Monopoly.prototype.cardUpdate = null;

        /**
         * Monopoly dicePair.
         * @member {game.IDicePair|null|undefined} dicePair
         * @memberof game.Monopoly
         * @instance
         */
        Monopoly.prototype.dicePair = null;

        /**
         * Monopoly currentStage.
         * @member {string} currentStage
         * @memberof game.Monopoly
         * @instance
         */
        Monopoly.prototype.currentStage = "";

        /**
         * Monopoly level.
         * @member {game.Ilevel|null|undefined} level
         * @memberof game.Monopoly
         * @instance
         */
        Monopoly.prototype.level = null;

        /**
         * Monopoly auction.
         * @member {game.Iauction|null|undefined} auction
         * @memberof game.Monopoly
         * @instance
         */
        Monopoly.prototype.auction = null;

        /**
         * Monopoly specialCardResponse.
         * @member {game.IspecialCardResponse|null|undefined} specialCardResponse
         * @memberof game.Monopoly
         * @instance
         */
        Monopoly.prototype.specialCardResponse = null;

        /**
         * Monopoly bankruptcy.
         * @member {game.Ibankruptcy|null|undefined} bankruptcy
         * @memberof game.Monopoly
         * @instance
         */
        Monopoly.prototype.bankruptcy = null;

        /**
         * Monopoly winner.
         * @member {string} winner
         * @memberof game.Monopoly
         * @instance
         */
        Monopoly.prototype.winner = "";

        /**
         * Monopoly doubleAggegateUpdate.
         * @member {number} doubleAggegateUpdate
         * @memberof game.Monopoly
         * @instance
         */
        Monopoly.prototype.doubleAggegateUpdate = 0;

        /**
         * Monopoly multiPlayerMoneyUpdate.
         * @member {game.ImultiPlayerMoneyUpdate|null|undefined} multiPlayerMoneyUpdate
         * @memberof game.Monopoly
         * @instance
         */
        Monopoly.prototype.multiPlayerMoneyUpdate = null;

        /**
         * Monopoly multiLevelUpdate.
         * @member {game.ImultiLevelUpdate|null|undefined} multiLevelUpdate
         * @memberof game.Monopoly
         * @instance
         */
        Monopoly.prototype.multiLevelUpdate = null;

        /**
         * Monopoly vacationCash.
         * @member {number|null|undefined} vacationCash
         * @memberof game.Monopoly
         * @instance
         */
        Monopoly.prototype.vacationCash = null;

        // OneOf field names bound to virtual getters and setters
        let $oneOfFields;

        /**
         * Monopoly _vacationCash.
         * @member {"vacationCash"|undefined} _vacationCash
         * @memberof game.Monopoly
         * @instance
         */
        Object.defineProperty(Monopoly.prototype, "_vacationCash", {
            get: $util.oneOfGetter($oneOfFields = ["vacationCash"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Creates a new Monopoly instance using the specified properties.
         * @function create
         * @memberof game.Monopoly
         * @static
         * @param {game.IMonopoly=} [properties] Properties to set
         * @returns {game.Monopoly} Monopoly instance
         */
        Monopoly.create = function create(properties) {
            return new Monopoly(properties);
        };

        /**
         * Encodes the specified Monopoly message. Does not implicitly {@link game.Monopoly.verify|verify} messages.
         * @function encode
         * @memberof game.Monopoly
         * @static
         * @param {game.IMonopoly} message Monopoly message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Monopoly.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.boardType != null && Object.hasOwnProperty.call(message, "boardType"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.boardType);
            if (message.players != null && message.players.length)
                for (let i = 0; i < message.players.length; ++i)
                    $root.game.Player.encode(message.players[i], writer.uint32(/* id 2, wireType 2 =*/18).fork()).ldelim();
            if (message.currentPlayer != null && Object.hasOwnProperty.call(message, "currentPlayer"))
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.currentPlayer);
            if (message.actionType != null && Object.hasOwnProperty.call(message, "actionType"))
                writer.uint32(/* id 4, wireType 2 =*/34).string(message.actionType);
            if (message.buy != null && Object.hasOwnProperty.call(message, "buy"))
                $root.game.buy.encode(message.buy, writer.uint32(/* id 5, wireType 2 =*/42).fork()).ldelim();
            if (message.positionUpdate != null && Object.hasOwnProperty.call(message, "positionUpdate"))
                $root.game.positionUpdate.encode(message.positionUpdate, writer.uint32(/* id 6, wireType 2 =*/50).fork()).ldelim();
            if (message.trade != null && Object.hasOwnProperty.call(message, "trade"))
                $root.game.trade.encode(message.trade, writer.uint32(/* id 7, wireType 2 =*/58).fork()).ldelim();
            if (message.moneyUpdate != null && Object.hasOwnProperty.call(message, "moneyUpdate"))
                $root.game.moneyUpdate.encode(message.moneyUpdate, writer.uint32(/* id 8, wireType 2 =*/66).fork()).ldelim();
            if (message.cardUpdate != null && Object.hasOwnProperty.call(message, "cardUpdate"))
                $root.game.CardUpdate.encode(message.cardUpdate, writer.uint32(/* id 9, wireType 2 =*/74).fork()).ldelim();
            if (message.dicePair != null && Object.hasOwnProperty.call(message, "dicePair"))
                $root.game.DicePair.encode(message.dicePair, writer.uint32(/* id 10, wireType 2 =*/82).fork()).ldelim();
            if (message.currentStage != null && Object.hasOwnProperty.call(message, "currentStage"))
                writer.uint32(/* id 11, wireType 2 =*/90).string(message.currentStage);
            if (message.level != null && Object.hasOwnProperty.call(message, "level"))
                $root.game.level.encode(message.level, writer.uint32(/* id 12, wireType 2 =*/98).fork()).ldelim();
            if (message.auction != null && Object.hasOwnProperty.call(message, "auction"))
                $root.game.auction.encode(message.auction, writer.uint32(/* id 13, wireType 2 =*/106).fork()).ldelim();
            if (message.specialCardResponse != null && Object.hasOwnProperty.call(message, "specialCardResponse"))
                $root.game.specialCardResponse.encode(message.specialCardResponse, writer.uint32(/* id 14, wireType 2 =*/114).fork()).ldelim();
            if (message.bankruptcy != null && Object.hasOwnProperty.call(message, "bankruptcy"))
                $root.game.bankruptcy.encode(message.bankruptcy, writer.uint32(/* id 15, wireType 2 =*/122).fork()).ldelim();
            if (message.winner != null && Object.hasOwnProperty.call(message, "winner"))
                writer.uint32(/* id 16, wireType 2 =*/130).string(message.winner);
            if (message.doubleAggegateUpdate != null && Object.hasOwnProperty.call(message, "doubleAggegateUpdate"))
                writer.uint32(/* id 17, wireType 0 =*/136).int32(message.doubleAggegateUpdate);
            if (message.multiPlayerMoneyUpdate != null && Object.hasOwnProperty.call(message, "multiPlayerMoneyUpdate"))
                $root.game.multiPlayerMoneyUpdate.encode(message.multiPlayerMoneyUpdate, writer.uint32(/* id 18, wireType 2 =*/146).fork()).ldelim();
            if (message.multiLevelUpdate != null && Object.hasOwnProperty.call(message, "multiLevelUpdate"))
                $root.game.multiLevelUpdate.encode(message.multiLevelUpdate, writer.uint32(/* id 19, wireType 2 =*/154).fork()).ldelim();
            if (message.vacationCash != null && Object.hasOwnProperty.call(message, "vacationCash"))
                writer.uint32(/* id 20, wireType 0 =*/160).int32(message.vacationCash);
            return writer;
        };

        /**
         * Encodes the specified Monopoly message, length delimited. Does not implicitly {@link game.Monopoly.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.Monopoly
         * @static
         * @param {game.IMonopoly} message Monopoly message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Monopoly.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a Monopoly message from the specified reader or buffer.
         * @function decode
         * @memberof game.Monopoly
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.Monopoly} Monopoly
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Monopoly.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.Monopoly();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.boardType = reader.string();
                        break;
                    }
                case 2: {
                        if (!(message.players && message.players.length))
                            message.players = [];
                        message.players.push($root.game.Player.decode(reader, reader.uint32()));
                        break;
                    }
                case 3: {
                        message.currentPlayer = reader.string();
                        break;
                    }
                case 4: {
                        message.actionType = reader.string();
                        break;
                    }
                case 5: {
                        message.buy = $root.game.buy.decode(reader, reader.uint32());
                        break;
                    }
                case 6: {
                        message.positionUpdate = $root.game.positionUpdate.decode(reader, reader.uint32());
                        break;
                    }
                case 7: {
                        message.trade = $root.game.trade.decode(reader, reader.uint32());
                        break;
                    }
                case 8: {
                        message.moneyUpdate = $root.game.moneyUpdate.decode(reader, reader.uint32());
                        break;
                    }
                case 9: {
                        message.cardUpdate = $root.game.CardUpdate.decode(reader, reader.uint32());
                        break;
                    }
                case 10: {
                        message.dicePair = $root.game.DicePair.decode(reader, reader.uint32());
                        break;
                    }
                case 11: {
                        message.currentStage = reader.string();
                        break;
                    }
                case 12: {
                        message.level = $root.game.level.decode(reader, reader.uint32());
                        break;
                    }
                case 13: {
                        message.auction = $root.game.auction.decode(reader, reader.uint32());
                        break;
                    }
                case 14: {
                        message.specialCardResponse = $root.game.specialCardResponse.decode(reader, reader.uint32());
                        break;
                    }
                case 15: {
                        message.bankruptcy = $root.game.bankruptcy.decode(reader, reader.uint32());
                        break;
                    }
                case 16: {
                        message.winner = reader.string();
                        break;
                    }
                case 17: {
                        message.doubleAggegateUpdate = reader.int32();
                        break;
                    }
                case 18: {
                        message.multiPlayerMoneyUpdate = $root.game.multiPlayerMoneyUpdate.decode(reader, reader.uint32());
                        break;
                    }
                case 19: {
                        message.multiLevelUpdate = $root.game.multiLevelUpdate.decode(reader, reader.uint32());
                        break;
                    }
                case 20: {
                        message.vacationCash = reader.int32();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a Monopoly message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.Monopoly
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.Monopoly} Monopoly
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Monopoly.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a Monopoly message.
         * @function verify
         * @memberof game.Monopoly
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        Monopoly.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            let properties = {};
            if (message.boardType != null && message.hasOwnProperty("boardType"))
                if (!$util.isString(message.boardType))
                    return "boardType: string expected";
            if (message.players != null && message.hasOwnProperty("players")) {
                if (!Array.isArray(message.players))
                    return "players: array expected";
                for (let i = 0; i < message.players.length; ++i) {
                    let error = $root.game.Player.verify(message.players[i]);
                    if (error)
                        return "players." + error;
                }
            }
            if (message.currentPlayer != null && message.hasOwnProperty("currentPlayer"))
                if (!$util.isString(message.currentPlayer))
                    return "currentPlayer: string expected";
            if (message.actionType != null && message.hasOwnProperty("actionType"))
                if (!$util.isString(message.actionType))
                    return "actionType: string expected";
            if (message.buy != null && message.hasOwnProperty("buy")) {
                let error = $root.game.buy.verify(message.buy);
                if (error)
                    return "buy." + error;
            }
            if (message.positionUpdate != null && message.hasOwnProperty("positionUpdate")) {
                let error = $root.game.positionUpdate.verify(message.positionUpdate);
                if (error)
                    return "positionUpdate." + error;
            }
            if (message.trade != null && message.hasOwnProperty("trade")) {
                let error = $root.game.trade.verify(message.trade);
                if (error)
                    return "trade." + error;
            }
            if (message.moneyUpdate != null && message.hasOwnProperty("moneyUpdate")) {
                let error = $root.game.moneyUpdate.verify(message.moneyUpdate);
                if (error)
                    return "moneyUpdate." + error;
            }
            if (message.cardUpdate != null && message.hasOwnProperty("cardUpdate")) {
                let error = $root.game.CardUpdate.verify(message.cardUpdate);
                if (error)
                    return "cardUpdate." + error;
            }
            if (message.dicePair != null && message.hasOwnProperty("dicePair")) {
                let error = $root.game.DicePair.verify(message.dicePair);
                if (error)
                    return "dicePair." + error;
            }
            if (message.currentStage != null && message.hasOwnProperty("currentStage"))
                if (!$util.isString(message.currentStage))
                    return "currentStage: string expected";
            if (message.level != null && message.hasOwnProperty("level")) {
                let error = $root.game.level.verify(message.level);
                if (error)
                    return "level." + error;
            }
            if (message.auction != null && message.hasOwnProperty("auction")) {
                let error = $root.game.auction.verify(message.auction);
                if (error)
                    return "auction." + error;
            }
            if (message.specialCardResponse != null && message.hasOwnProperty("specialCardResponse")) {
                let error = $root.game.specialCardResponse.verify(message.specialCardResponse);
                if (error)
                    return "specialCardResponse." + error;
            }
            if (message.bankruptcy != null && message.hasOwnProperty("bankruptcy")) {
                let error = $root.game.bankruptcy.verify(message.bankruptcy);
                if (error)
                    return "bankruptcy." + error;
            }
            if (message.winner != null && message.hasOwnProperty("winner"))
                if (!$util.isString(message.winner))
                    return "winner: string expected";
            if (message.doubleAggegateUpdate != null && message.hasOwnProperty("doubleAggegateUpdate"))
                if (!$util.isInteger(message.doubleAggegateUpdate))
                    return "doubleAggegateUpdate: integer expected";
            if (message.multiPlayerMoneyUpdate != null && message.hasOwnProperty("multiPlayerMoneyUpdate")) {
                let error = $root.game.multiPlayerMoneyUpdate.verify(message.multiPlayerMoneyUpdate);
                if (error)
                    return "multiPlayerMoneyUpdate." + error;
            }
            if (message.multiLevelUpdate != null && message.hasOwnProperty("multiLevelUpdate")) {
                let error = $root.game.multiLevelUpdate.verify(message.multiLevelUpdate);
                if (error)
                    return "multiLevelUpdate." + error;
            }
            if (message.vacationCash != null && message.hasOwnProperty("vacationCash")) {
                properties._vacationCash = 1;
                if (!$util.isInteger(message.vacationCash))
                    return "vacationCash: integer expected";
            }
            return null;
        };

        /**
         * Creates a Monopoly message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.Monopoly
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.Monopoly} Monopoly
         */
        Monopoly.fromObject = function fromObject(object) {
            if (object instanceof $root.game.Monopoly)
                return object;
            let message = new $root.game.Monopoly();
            if (object.boardType != null)
                message.boardType = String(object.boardType);
            if (object.players) {
                if (!Array.isArray(object.players))
                    throw TypeError(".game.Monopoly.players: array expected");
                message.players = [];
                for (let i = 0; i < object.players.length; ++i) {
                    if (typeof object.players[i] !== "object")
                        throw TypeError(".game.Monopoly.players: object expected");
                    message.players[i] = $root.game.Player.fromObject(object.players[i]);
                }
            }
            if (object.currentPlayer != null)
                message.currentPlayer = String(object.currentPlayer);
            if (object.actionType != null)
                message.actionType = String(object.actionType);
            if (object.buy != null) {
                if (typeof object.buy !== "object")
                    throw TypeError(".game.Monopoly.buy: object expected");
                message.buy = $root.game.buy.fromObject(object.buy);
            }
            if (object.positionUpdate != null) {
                if (typeof object.positionUpdate !== "object")
                    throw TypeError(".game.Monopoly.positionUpdate: object expected");
                message.positionUpdate = $root.game.positionUpdate.fromObject(object.positionUpdate);
            }
            if (object.trade != null) {
                if (typeof object.trade !== "object")
                    throw TypeError(".game.Monopoly.trade: object expected");
                message.trade = $root.game.trade.fromObject(object.trade);
            }
            if (object.moneyUpdate != null) {
                if (typeof object.moneyUpdate !== "object")
                    throw TypeError(".game.Monopoly.moneyUpdate: object expected");
                message.moneyUpdate = $root.game.moneyUpdate.fromObject(object.moneyUpdate);
            }
            if (object.cardUpdate != null) {
                if (typeof object.cardUpdate !== "object")
                    throw TypeError(".game.Monopoly.cardUpdate: object expected");
                message.cardUpdate = $root.game.CardUpdate.fromObject(object.cardUpdate);
            }
            if (object.dicePair != null) {
                if (typeof object.dicePair !== "object")
                    throw TypeError(".game.Monopoly.dicePair: object expected");
                message.dicePair = $root.game.DicePair.fromObject(object.dicePair);
            }
            if (object.currentStage != null)
                message.currentStage = String(object.currentStage);
            if (object.level != null) {
                if (typeof object.level !== "object")
                    throw TypeError(".game.Monopoly.level: object expected");
                message.level = $root.game.level.fromObject(object.level);
            }
            if (object.auction != null) {
                if (typeof object.auction !== "object")
                    throw TypeError(".game.Monopoly.auction: object expected");
                message.auction = $root.game.auction.fromObject(object.auction);
            }
            if (object.specialCardResponse != null) {
                if (typeof object.specialCardResponse !== "object")
                    throw TypeError(".game.Monopoly.specialCardResponse: object expected");
                message.specialCardResponse = $root.game.specialCardResponse.fromObject(object.specialCardResponse);
            }
            if (object.bankruptcy != null) {
                if (typeof object.bankruptcy !== "object")
                    throw TypeError(".game.Monopoly.bankruptcy: object expected");
                message.bankruptcy = $root.game.bankruptcy.fromObject(object.bankruptcy);
            }
            if (object.winner != null)
                message.winner = String(object.winner);
            if (object.doubleAggegateUpdate != null)
                message.doubleAggegateUpdate = object.doubleAggegateUpdate | 0;
            if (object.multiPlayerMoneyUpdate != null) {
                if (typeof object.multiPlayerMoneyUpdate !== "object")
                    throw TypeError(".game.Monopoly.multiPlayerMoneyUpdate: object expected");
                message.multiPlayerMoneyUpdate = $root.game.multiPlayerMoneyUpdate.fromObject(object.multiPlayerMoneyUpdate);
            }
            if (object.multiLevelUpdate != null) {
                if (typeof object.multiLevelUpdate !== "object")
                    throw TypeError(".game.Monopoly.multiLevelUpdate: object expected");
                message.multiLevelUpdate = $root.game.multiLevelUpdate.fromObject(object.multiLevelUpdate);
            }
            if (object.vacationCash != null)
                message.vacationCash = object.vacationCash | 0;
            return message;
        };

        /**
         * Creates a plain object from a Monopoly message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.Monopoly
         * @static
         * @param {game.Monopoly} message Monopoly
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        Monopoly.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.arrays || options.defaults)
                object.players = [];
            if (options.defaults) {
                object.boardType = "";
                object.currentPlayer = "";
                object.actionType = "";
                object.buy = null;
                object.positionUpdate = null;
                object.trade = null;
                object.moneyUpdate = null;
                object.cardUpdate = null;
                object.dicePair = null;
                object.currentStage = "";
                object.level = null;
                object.auction = null;
                object.specialCardResponse = null;
                object.bankruptcy = null;
                object.winner = "";
                object.doubleAggegateUpdate = 0;
                object.multiPlayerMoneyUpdate = null;
                object.multiLevelUpdate = null;
            }
            if (message.boardType != null && message.hasOwnProperty("boardType"))
                object.boardType = message.boardType;
            if (message.players && message.players.length) {
                object.players = [];
                for (let j = 0; j < message.players.length; ++j)
                    object.players[j] = $root.game.Player.toObject(message.players[j], options);
            }
            if (message.currentPlayer != null && message.hasOwnProperty("currentPlayer"))
                object.currentPlayer = message.currentPlayer;
            if (message.actionType != null && message.hasOwnProperty("actionType"))
                object.actionType = message.actionType;
            if (message.buy != null && message.hasOwnProperty("buy"))
                object.buy = $root.game.buy.toObject(message.buy, options);
            if (message.positionUpdate != null && message.hasOwnProperty("positionUpdate"))
                object.positionUpdate = $root.game.positionUpdate.toObject(message.positionUpdate, options);
            if (message.trade != null && message.hasOwnProperty("trade"))
                object.trade = $root.game.trade.toObject(message.trade, options);
            if (message.moneyUpdate != null && message.hasOwnProperty("moneyUpdate"))
                object.moneyUpdate = $root.game.moneyUpdate.toObject(message.moneyUpdate, options);
            if (message.cardUpdate != null && message.hasOwnProperty("cardUpdate"))
                object.cardUpdate = $root.game.CardUpdate.toObject(message.cardUpdate, options);
            if (message.dicePair != null && message.hasOwnProperty("dicePair"))
                object.dicePair = $root.game.DicePair.toObject(message.dicePair, options);
            if (message.currentStage != null && message.hasOwnProperty("currentStage"))
                object.currentStage = message.currentStage;
            if (message.level != null && message.hasOwnProperty("level"))
                object.level = $root.game.level.toObject(message.level, options);
            if (message.auction != null && message.hasOwnProperty("auction"))
                object.auction = $root.game.auction.toObject(message.auction, options);
            if (message.specialCardResponse != null && message.hasOwnProperty("specialCardResponse"))
                object.specialCardResponse = $root.game.specialCardResponse.toObject(message.specialCardResponse, options);
            if (message.bankruptcy != null && message.hasOwnProperty("bankruptcy"))
                object.bankruptcy = $root.game.bankruptcy.toObject(message.bankruptcy, options);
            if (message.winner != null && message.hasOwnProperty("winner"))
                object.winner = message.winner;
            if (message.doubleAggegateUpdate != null && message.hasOwnProperty("doubleAggegateUpdate"))
                object.doubleAggegateUpdate = message.doubleAggegateUpdate;
            if (message.multiPlayerMoneyUpdate != null && message.hasOwnProperty("multiPlayerMoneyUpdate"))
                object.multiPlayerMoneyUpdate = $root.game.multiPlayerMoneyUpdate.toObject(message.multiPlayerMoneyUpdate, options);
            if (message.multiLevelUpdate != null && message.hasOwnProperty("multiLevelUpdate"))
                object.multiLevelUpdate = $root.game.multiLevelUpdate.toObject(message.multiLevelUpdate, options);
            if (message.vacationCash != null && message.hasOwnProperty("vacationCash")) {
                object.vacationCash = message.vacationCash;
                if (options.oneofs)
                    object._vacationCash = "vacationCash";
            }
            return object;
        };

        /**
         * Converts this Monopoly to JSON.
         * @function toJSON
         * @memberof game.Monopoly
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        Monopoly.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for Monopoly
         * @function getTypeUrl
         * @memberof game.Monopoly
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        Monopoly.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.Monopoly";
        };

        return Monopoly;
    })();

    game.Customization = (function() {

        /**
         * Properties of a Customization.
         * @memberof game
         * @interface ICustomization
         * @property {string|null} [token] Customization token
         * @property {string|null} [dice] Customization dice
         * @property {string|null} [deck] Customization deck
         * @property {string|null} [theme] Customization theme
         * @property {string|null} [color] Customization color
         * @property {string|null} [customizationType] Customization customizationType
         * @property {string|null} [userId] Customization userId
         */

        /**
         * Constructs a new Customization.
         * @memberof game
         * @classdesc Represents a Customization.
         * @implements ICustomization
         * @constructor
         * @param {game.ICustomization=} [properties] Properties to set
         */
        function Customization(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * Customization token.
         * @member {string} token
         * @memberof game.Customization
         * @instance
         */
        Customization.prototype.token = "";

        /**
         * Customization dice.
         * @member {string} dice
         * @memberof game.Customization
         * @instance
         */
        Customization.prototype.dice = "";

        /**
         * Customization deck.
         * @member {string} deck
         * @memberof game.Customization
         * @instance
         */
        Customization.prototype.deck = "";

        /**
         * Customization theme.
         * @member {string} theme
         * @memberof game.Customization
         * @instance
         */
        Customization.prototype.theme = "";

        /**
         * Customization color.
         * @member {string} color
         * @memberof game.Customization
         * @instance
         */
        Customization.prototype.color = "";

        /**
         * Customization customizationType.
         * @member {string} customizationType
         * @memberof game.Customization
         * @instance
         */
        Customization.prototype.customizationType = "";

        /**
         * Customization userId.
         * @member {string} userId
         * @memberof game.Customization
         * @instance
         */
        Customization.prototype.userId = "";

        /**
         * Creates a new Customization instance using the specified properties.
         * @function create
         * @memberof game.Customization
         * @static
         * @param {game.ICustomization=} [properties] Properties to set
         * @returns {game.Customization} Customization instance
         */
        Customization.create = function create(properties) {
            return new Customization(properties);
        };

        /**
         * Encodes the specified Customization message. Does not implicitly {@link game.Customization.verify|verify} messages.
         * @function encode
         * @memberof game.Customization
         * @static
         * @param {game.ICustomization} message Customization message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Customization.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.token != null && Object.hasOwnProperty.call(message, "token"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.token);
            if (message.dice != null && Object.hasOwnProperty.call(message, "dice"))
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.dice);
            if (message.deck != null && Object.hasOwnProperty.call(message, "deck"))
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.deck);
            if (message.theme != null && Object.hasOwnProperty.call(message, "theme"))
                writer.uint32(/* id 4, wireType 2 =*/34).string(message.theme);
            if (message.color != null && Object.hasOwnProperty.call(message, "color"))
                writer.uint32(/* id 5, wireType 2 =*/42).string(message.color);
            if (message.customizationType != null && Object.hasOwnProperty.call(message, "customizationType"))
                writer.uint32(/* id 6, wireType 2 =*/50).string(message.customizationType);
            if (message.userId != null && Object.hasOwnProperty.call(message, "userId"))
                writer.uint32(/* id 7, wireType 2 =*/58).string(message.userId);
            return writer;
        };

        /**
         * Encodes the specified Customization message, length delimited. Does not implicitly {@link game.Customization.verify|verify} messages.
         * @function encodeDelimited
         * @memberof game.Customization
         * @static
         * @param {game.ICustomization} message Customization message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Customization.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a Customization message from the specified reader or buffer.
         * @function decode
         * @memberof game.Customization
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {game.Customization} Customization
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Customization.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.game.Customization();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.token = reader.string();
                        break;
                    }
                case 2: {
                        message.dice = reader.string();
                        break;
                    }
                case 3: {
                        message.deck = reader.string();
                        break;
                    }
                case 4: {
                        message.theme = reader.string();
                        break;
                    }
                case 5: {
                        message.color = reader.string();
                        break;
                    }
                case 6: {
                        message.customizationType = reader.string();
                        break;
                    }
                case 7: {
                        message.userId = reader.string();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a Customization message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof game.Customization
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {game.Customization} Customization
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Customization.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a Customization message.
         * @function verify
         * @memberof game.Customization
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        Customization.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.token != null && message.hasOwnProperty("token"))
                if (!$util.isString(message.token))
                    return "token: string expected";
            if (message.dice != null && message.hasOwnProperty("dice"))
                if (!$util.isString(message.dice))
                    return "dice: string expected";
            if (message.deck != null && message.hasOwnProperty("deck"))
                if (!$util.isString(message.deck))
                    return "deck: string expected";
            if (message.theme != null && message.hasOwnProperty("theme"))
                if (!$util.isString(message.theme))
                    return "theme: string expected";
            if (message.color != null && message.hasOwnProperty("color"))
                if (!$util.isString(message.color))
                    return "color: string expected";
            if (message.customizationType != null && message.hasOwnProperty("customizationType"))
                if (!$util.isString(message.customizationType))
                    return "customizationType: string expected";
            if (message.userId != null && message.hasOwnProperty("userId"))
                if (!$util.isString(message.userId))
                    return "userId: string expected";
            return null;
        };

        /**
         * Creates a Customization message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof game.Customization
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {game.Customization} Customization
         */
        Customization.fromObject = function fromObject(object) {
            if (object instanceof $root.game.Customization)
                return object;
            let message = new $root.game.Customization();
            if (object.token != null)
                message.token = String(object.token);
            if (object.dice != null)
                message.dice = String(object.dice);
            if (object.deck != null)
                message.deck = String(object.deck);
            if (object.theme != null)
                message.theme = String(object.theme);
            if (object.color != null)
                message.color = String(object.color);
            if (object.customizationType != null)
                message.customizationType = String(object.customizationType);
            if (object.userId != null)
                message.userId = String(object.userId);
            return message;
        };

        /**
         * Creates a plain object from a Customization message. Also converts values to other types if specified.
         * @function toObject
         * @memberof game.Customization
         * @static
         * @param {game.Customization} message Customization
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        Customization.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.token = "";
                object.dice = "";
                object.deck = "";
                object.theme = "";
                object.color = "";
                object.customizationType = "";
                object.userId = "";
            }
            if (message.token != null && message.hasOwnProperty("token"))
                object.token = message.token;
            if (message.dice != null && message.hasOwnProperty("dice"))
                object.dice = message.dice;
            if (message.deck != null && message.hasOwnProperty("deck"))
                object.deck = message.deck;
            if (message.theme != null && message.hasOwnProperty("theme"))
                object.theme = message.theme;
            if (message.color != null && message.hasOwnProperty("color"))
                object.color = message.color;
            if (message.customizationType != null && message.hasOwnProperty("customizationType"))
                object.customizationType = message.customizationType;
            if (message.userId != null && message.hasOwnProperty("userId"))
                object.userId = message.userId;
            return object;
        };

        /**
         * Converts this Customization to JSON.
         * @function toJSON
         * @memberof game.Customization
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        Customization.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for Customization
         * @function getTypeUrl
         * @memberof game.Customization
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        Customization.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/game.Customization";
        };

        return Customization;
    })();

    return game;
})();

export const message = $root.message = (() => {

    /**
     * Namespace message.
     * @exports message
     * @namespace
     */
    const message = {};

    message.Error = (function() {

        /**
         * Properties of an Error.
         * @memberof message
         * @interface IError
         * @property {string|null} [message] Error message
         * @property {string|null} [title] Error title
         * @property {number|null} [code] Error code
         */

        /**
         * Constructs a new Error.
         * @memberof message
         * @classdesc Represents an Error.
         * @implements IError
         * @constructor
         * @param {message.IError=} [properties] Properties to set
         */
        function Error(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * Error message.
         * @member {string} message
         * @memberof message.Error
         * @instance
         */
        Error.prototype.message = "";

        /**
         * Error title.
         * @member {string} title
         * @memberof message.Error
         * @instance
         */
        Error.prototype.title = "";

        /**
         * Error code.
         * @member {number|null|undefined} code
         * @memberof message.Error
         * @instance
         */
        Error.prototype.code = null;

        // OneOf field names bound to virtual getters and setters
        let $oneOfFields;

        /**
         * Error _code.
         * @member {"code"|undefined} _code
         * @memberof message.Error
         * @instance
         */
        Object.defineProperty(Error.prototype, "_code", {
            get: $util.oneOfGetter($oneOfFields = ["code"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Creates a new Error instance using the specified properties.
         * @function create
         * @memberof message.Error
         * @static
         * @param {message.IError=} [properties] Properties to set
         * @returns {message.Error} Error instance
         */
        Error.create = function create(properties) {
            return new Error(properties);
        };

        /**
         * Encodes the specified Error message. Does not implicitly {@link message.Error.verify|verify} messages.
         * @function encode
         * @memberof message.Error
         * @static
         * @param {message.IError} message Error message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Error.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.message != null && Object.hasOwnProperty.call(message, "message"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.message);
            if (message.title != null && Object.hasOwnProperty.call(message, "title"))
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.title);
            if (message.code != null && Object.hasOwnProperty.call(message, "code"))
                writer.uint32(/* id 3, wireType 0 =*/24).int32(message.code);
            return writer;
        };

        /**
         * Encodes the specified Error message, length delimited. Does not implicitly {@link message.Error.verify|verify} messages.
         * @function encodeDelimited
         * @memberof message.Error
         * @static
         * @param {message.IError} message Error message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Error.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes an Error message from the specified reader or buffer.
         * @function decode
         * @memberof message.Error
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {message.Error} Error
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Error.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.message.Error();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.message = reader.string();
                        break;
                    }
                case 2: {
                        message.title = reader.string();
                        break;
                    }
                case 3: {
                        message.code = reader.int32();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes an Error message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof message.Error
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {message.Error} Error
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Error.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies an Error message.
         * @function verify
         * @memberof message.Error
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        Error.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            let properties = {};
            if (message.message != null && message.hasOwnProperty("message"))
                if (!$util.isString(message.message))
                    return "message: string expected";
            if (message.title != null && message.hasOwnProperty("title"))
                if (!$util.isString(message.title))
                    return "title: string expected";
            if (message.code != null && message.hasOwnProperty("code")) {
                properties._code = 1;
                if (!$util.isInteger(message.code))
                    return "code: integer expected";
            }
            return null;
        };

        /**
         * Creates an Error message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof message.Error
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {message.Error} Error
         */
        Error.fromObject = function fromObject(object) {
            if (object instanceof $root.message.Error)
                return object;
            let message = new $root.message.Error();
            if (object.message != null)
                message.message = String(object.message);
            if (object.title != null)
                message.title = String(object.title);
            if (object.code != null)
                message.code = object.code | 0;
            return message;
        };

        /**
         * Creates a plain object from an Error message. Also converts values to other types if specified.
         * @function toObject
         * @memberof message.Error
         * @static
         * @param {message.Error} message Error
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        Error.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.message = "";
                object.title = "";
            }
            if (message.message != null && message.hasOwnProperty("message"))
                object.message = message.message;
            if (message.title != null && message.hasOwnProperty("title"))
                object.title = message.title;
            if (message.code != null && message.hasOwnProperty("code")) {
                object.code = message.code;
                if (options.oneofs)
                    object._code = "code";
            }
            return object;
        };

        /**
         * Converts this Error to JSON.
         * @function toJSON
         * @memberof message.Error
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        Error.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for Error
         * @function getTypeUrl
         * @memberof message.Error
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        Error.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/message.Error";
        };

        return Error;
    })();

    message.VoteUpdate = (function() {

        /**
         * Properties of a VoteUpdate.
         * @memberof message
         * @interface IVoteUpdate
         * @property {string|null} [kicked] VoteUpdate kicked
         * @property {number|null} [votes] VoteUpdate votes
         * @property {string|null} [voter] VoteUpdate voter
         */

        /**
         * Constructs a new VoteUpdate.
         * @memberof message
         * @classdesc Represents a VoteUpdate.
         * @implements IVoteUpdate
         * @constructor
         * @param {message.IVoteUpdate=} [properties] Properties to set
         */
        function VoteUpdate(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * VoteUpdate kicked.
         * @member {string} kicked
         * @memberof message.VoteUpdate
         * @instance
         */
        VoteUpdate.prototype.kicked = "";

        /**
         * VoteUpdate votes.
         * @member {number} votes
         * @memberof message.VoteUpdate
         * @instance
         */
        VoteUpdate.prototype.votes = 0;

        /**
         * VoteUpdate voter.
         * @member {string} voter
         * @memberof message.VoteUpdate
         * @instance
         */
        VoteUpdate.prototype.voter = "";

        /**
         * Creates a new VoteUpdate instance using the specified properties.
         * @function create
         * @memberof message.VoteUpdate
         * @static
         * @param {message.IVoteUpdate=} [properties] Properties to set
         * @returns {message.VoteUpdate} VoteUpdate instance
         */
        VoteUpdate.create = function create(properties) {
            return new VoteUpdate(properties);
        };

        /**
         * Encodes the specified VoteUpdate message. Does not implicitly {@link message.VoteUpdate.verify|verify} messages.
         * @function encode
         * @memberof message.VoteUpdate
         * @static
         * @param {message.IVoteUpdate} message VoteUpdate message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        VoteUpdate.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.kicked != null && Object.hasOwnProperty.call(message, "kicked"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.kicked);
            if (message.votes != null && Object.hasOwnProperty.call(message, "votes"))
                writer.uint32(/* id 2, wireType 0 =*/16).int32(message.votes);
            if (message.voter != null && Object.hasOwnProperty.call(message, "voter"))
                writer.uint32(/* id 3, wireType 2 =*/26).string(message.voter);
            return writer;
        };

        /**
         * Encodes the specified VoteUpdate message, length delimited. Does not implicitly {@link message.VoteUpdate.verify|verify} messages.
         * @function encodeDelimited
         * @memberof message.VoteUpdate
         * @static
         * @param {message.IVoteUpdate} message VoteUpdate message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        VoteUpdate.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a VoteUpdate message from the specified reader or buffer.
         * @function decode
         * @memberof message.VoteUpdate
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {message.VoteUpdate} VoteUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        VoteUpdate.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.message.VoteUpdate();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.kicked = reader.string();
                        break;
                    }
                case 2: {
                        message.votes = reader.int32();
                        break;
                    }
                case 3: {
                        message.voter = reader.string();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a VoteUpdate message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof message.VoteUpdate
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {message.VoteUpdate} VoteUpdate
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        VoteUpdate.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a VoteUpdate message.
         * @function verify
         * @memberof message.VoteUpdate
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        VoteUpdate.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.kicked != null && message.hasOwnProperty("kicked"))
                if (!$util.isString(message.kicked))
                    return "kicked: string expected";
            if (message.votes != null && message.hasOwnProperty("votes"))
                if (!$util.isInteger(message.votes))
                    return "votes: integer expected";
            if (message.voter != null && message.hasOwnProperty("voter"))
                if (!$util.isString(message.voter))
                    return "voter: string expected";
            return null;
        };

        /**
         * Creates a VoteUpdate message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof message.VoteUpdate
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {message.VoteUpdate} VoteUpdate
         */
        VoteUpdate.fromObject = function fromObject(object) {
            if (object instanceof $root.message.VoteUpdate)
                return object;
            let message = new $root.message.VoteUpdate();
            if (object.kicked != null)
                message.kicked = String(object.kicked);
            if (object.votes != null)
                message.votes = object.votes | 0;
            if (object.voter != null)
                message.voter = String(object.voter);
            return message;
        };

        /**
         * Creates a plain object from a VoteUpdate message. Also converts values to other types if specified.
         * @function toObject
         * @memberof message.VoteUpdate
         * @static
         * @param {message.VoteUpdate} message VoteUpdate
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        VoteUpdate.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.kicked = "";
                object.votes = 0;
                object.voter = "";
            }
            if (message.kicked != null && message.hasOwnProperty("kicked"))
                object.kicked = message.kicked;
            if (message.votes != null && message.hasOwnProperty("votes"))
                object.votes = message.votes;
            if (message.voter != null && message.hasOwnProperty("voter"))
                object.voter = message.voter;
            return object;
        };

        /**
         * Converts this VoteUpdate to JSON.
         * @function toJSON
         * @memberof message.VoteUpdate
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        VoteUpdate.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for VoteUpdate
         * @function getTypeUrl
         * @memberof message.VoteUpdate
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        VoteUpdate.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/message.VoteUpdate";
        };

        return VoteUpdate;
    })();

    message.Kick = (function() {

        /**
         * Properties of a Kick.
         * @memberof message
         * @interface IKick
         * @property {string|null} [kicked] Kick kicked
         * @property {message.IVoteUpdate|null} [votes] Kick votes
         */

        /**
         * Constructs a new Kick.
         * @memberof message
         * @classdesc Represents a Kick.
         * @implements IKick
         * @constructor
         * @param {message.IKick=} [properties] Properties to set
         */
        function Kick(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * Kick kicked.
         * @member {string} kicked
         * @memberof message.Kick
         * @instance
         */
        Kick.prototype.kicked = "";

        /**
         * Kick votes.
         * @member {message.IVoteUpdate|null|undefined} votes
         * @memberof message.Kick
         * @instance
         */
        Kick.prototype.votes = null;

        /**
         * Creates a new Kick instance using the specified properties.
         * @function create
         * @memberof message.Kick
         * @static
         * @param {message.IKick=} [properties] Properties to set
         * @returns {message.Kick} Kick instance
         */
        Kick.create = function create(properties) {
            return new Kick(properties);
        };

        /**
         * Encodes the specified Kick message. Does not implicitly {@link message.Kick.verify|verify} messages.
         * @function encode
         * @memberof message.Kick
         * @static
         * @param {message.IKick} message Kick message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Kick.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.kicked != null && Object.hasOwnProperty.call(message, "kicked"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.kicked);
            if (message.votes != null && Object.hasOwnProperty.call(message, "votes"))
                $root.message.VoteUpdate.encode(message.votes, writer.uint32(/* id 2, wireType 2 =*/18).fork()).ldelim();
            return writer;
        };

        /**
         * Encodes the specified Kick message, length delimited. Does not implicitly {@link message.Kick.verify|verify} messages.
         * @function encodeDelimited
         * @memberof message.Kick
         * @static
         * @param {message.IKick} message Kick message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Kick.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a Kick message from the specified reader or buffer.
         * @function decode
         * @memberof message.Kick
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {message.Kick} Kick
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Kick.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.message.Kick();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.kicked = reader.string();
                        break;
                    }
                case 2: {
                        message.votes = $root.message.VoteUpdate.decode(reader, reader.uint32());
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a Kick message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof message.Kick
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {message.Kick} Kick
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Kick.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a Kick message.
         * @function verify
         * @memberof message.Kick
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        Kick.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.kicked != null && message.hasOwnProperty("kicked"))
                if (!$util.isString(message.kicked))
                    return "kicked: string expected";
            if (message.votes != null && message.hasOwnProperty("votes")) {
                let error = $root.message.VoteUpdate.verify(message.votes);
                if (error)
                    return "votes." + error;
            }
            return null;
        };

        /**
         * Creates a Kick message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof message.Kick
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {message.Kick} Kick
         */
        Kick.fromObject = function fromObject(object) {
            if (object instanceof $root.message.Kick)
                return object;
            let message = new $root.message.Kick();
            if (object.kicked != null)
                message.kicked = String(object.kicked);
            if (object.votes != null) {
                if (typeof object.votes !== "object")
                    throw TypeError(".message.Kick.votes: object expected");
                message.votes = $root.message.VoteUpdate.fromObject(object.votes);
            }
            return message;
        };

        /**
         * Creates a plain object from a Kick message. Also converts values to other types if specified.
         * @function toObject
         * @memberof message.Kick
         * @static
         * @param {message.Kick} message Kick
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        Kick.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.kicked = "";
                object.votes = null;
            }
            if (message.kicked != null && message.hasOwnProperty("kicked"))
                object.kicked = message.kicked;
            if (message.votes != null && message.hasOwnProperty("votes"))
                object.votes = $root.message.VoteUpdate.toObject(message.votes, options);
            return object;
        };

        /**
         * Converts this Kick to JSON.
         * @function toJSON
         * @memberof message.Kick
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        Kick.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for Kick
         * @function getTypeUrl
         * @memberof message.Kick
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        Kick.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/message.Kick";
        };

        return Kick;
    })();

    message.Message = (function() {

        /**
         * Properties of a Message.
         * @memberof message
         * @interface IMessage
         * @property {chat.IChat|null} [chat] Message chat
         * @property {game.IGameInfo|null} [gameInfo] Message gameInfo
         * @property {message.IKick|null} [kick] Message kick
         * @property {message.IError|null} [error] Message error
         * @property {game.IMonopoly|null} [monopoly] Message monopoly
         * @property {game.IUno|null} [uno] Message uno
         * @property {game.ILudo|null} [ludo] Message ludo
         * @property {game.ICustomization|null} [customization] Message customization
         */

        /**
         * Constructs a new Message.
         * @memberof message
         * @classdesc Represents a Message.
         * @implements IMessage
         * @constructor
         * @param {message.IMessage=} [properties] Properties to set
         */
        function Message(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * Message chat.
         * @member {chat.IChat|null|undefined} chat
         * @memberof message.Message
         * @instance
         */
        Message.prototype.chat = null;

        /**
         * Message gameInfo.
         * @member {game.IGameInfo|null|undefined} gameInfo
         * @memberof message.Message
         * @instance
         */
        Message.prototype.gameInfo = null;

        /**
         * Message kick.
         * @member {message.IKick|null|undefined} kick
         * @memberof message.Message
         * @instance
         */
        Message.prototype.kick = null;

        /**
         * Message error.
         * @member {message.IError|null|undefined} error
         * @memberof message.Message
         * @instance
         */
        Message.prototype.error = null;

        /**
         * Message monopoly.
         * @member {game.IMonopoly|null|undefined} monopoly
         * @memberof message.Message
         * @instance
         */
        Message.prototype.monopoly = null;

        /**
         * Message uno.
         * @member {game.IUno|null|undefined} uno
         * @memberof message.Message
         * @instance
         */
        Message.prototype.uno = null;

        /**
         * Message ludo.
         * @member {game.ILudo|null|undefined} ludo
         * @memberof message.Message
         * @instance
         */
        Message.prototype.ludo = null;

        /**
         * Message customization.
         * @member {game.ICustomization|null|undefined} customization
         * @memberof message.Message
         * @instance
         */
        Message.prototype.customization = null;

        // OneOf field names bound to virtual getters and setters
        let $oneOfFields;

        /**
         * Message payload.
         * @member {"chat"|"gameInfo"|"kick"|"error"|"monopoly"|"uno"|"ludo"|"customization"|undefined} payload
         * @memberof message.Message
         * @instance
         */
        Object.defineProperty(Message.prototype, "payload", {
            get: $util.oneOfGetter($oneOfFields = ["chat", "gameInfo", "kick", "error", "monopoly", "uno", "ludo", "customization"]),
            set: $util.oneOfSetter($oneOfFields)
        });

        /**
         * Creates a new Message instance using the specified properties.
         * @function create
         * @memberof message.Message
         * @static
         * @param {message.IMessage=} [properties] Properties to set
         * @returns {message.Message} Message instance
         */
        Message.create = function create(properties) {
            return new Message(properties);
        };

        /**
         * Encodes the specified Message message. Does not implicitly {@link message.Message.verify|verify} messages.
         * @function encode
         * @memberof message.Message
         * @static
         * @param {message.IMessage} message Message message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Message.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.chat != null && Object.hasOwnProperty.call(message, "chat"))
                $root.chat.Chat.encode(message.chat, writer.uint32(/* id 1, wireType 2 =*/10).fork()).ldelim();
            if (message.gameInfo != null && Object.hasOwnProperty.call(message, "gameInfo"))
                $root.game.GameInfo.encode(message.gameInfo, writer.uint32(/* id 2, wireType 2 =*/18).fork()).ldelim();
            if (message.kick != null && Object.hasOwnProperty.call(message, "kick"))
                $root.message.Kick.encode(message.kick, writer.uint32(/* id 3, wireType 2 =*/26).fork()).ldelim();
            if (message.error != null && Object.hasOwnProperty.call(message, "error"))
                $root.message.Error.encode(message.error, writer.uint32(/* id 4, wireType 2 =*/34).fork()).ldelim();
            if (message.monopoly != null && Object.hasOwnProperty.call(message, "monopoly"))
                $root.game.Monopoly.encode(message.monopoly, writer.uint32(/* id 5, wireType 2 =*/42).fork()).ldelim();
            if (message.uno != null && Object.hasOwnProperty.call(message, "uno"))
                $root.game.Uno.encode(message.uno, writer.uint32(/* id 6, wireType 2 =*/50).fork()).ldelim();
            if (message.ludo != null && Object.hasOwnProperty.call(message, "ludo"))
                $root.game.Ludo.encode(message.ludo, writer.uint32(/* id 7, wireType 2 =*/58).fork()).ldelim();
            if (message.customization != null && Object.hasOwnProperty.call(message, "customization"))
                $root.game.Customization.encode(message.customization, writer.uint32(/* id 8, wireType 2 =*/66).fork()).ldelim();
            return writer;
        };

        /**
         * Encodes the specified Message message, length delimited. Does not implicitly {@link message.Message.verify|verify} messages.
         * @function encodeDelimited
         * @memberof message.Message
         * @static
         * @param {message.IMessage} message Message message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        Message.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a Message message from the specified reader or buffer.
         * @function decode
         * @memberof message.Message
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {message.Message} Message
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Message.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.message.Message();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.chat = $root.chat.Chat.decode(reader, reader.uint32());
                        break;
                    }
                case 2: {
                        message.gameInfo = $root.game.GameInfo.decode(reader, reader.uint32());
                        break;
                    }
                case 3: {
                        message.kick = $root.message.Kick.decode(reader, reader.uint32());
                        break;
                    }
                case 4: {
                        message.error = $root.message.Error.decode(reader, reader.uint32());
                        break;
                    }
                case 5: {
                        message.monopoly = $root.game.Monopoly.decode(reader, reader.uint32());
                        break;
                    }
                case 6: {
                        message.uno = $root.game.Uno.decode(reader, reader.uint32());
                        break;
                    }
                case 7: {
                        message.ludo = $root.game.Ludo.decode(reader, reader.uint32());
                        break;
                    }
                case 8: {
                        message.customization = $root.game.Customization.decode(reader, reader.uint32());
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a Message message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof message.Message
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {message.Message} Message
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        Message.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a Message message.
         * @function verify
         * @memberof message.Message
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        Message.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            let properties = {};
            if (message.chat != null && message.hasOwnProperty("chat")) {
                properties.payload = 1;
                {
                    let error = $root.chat.Chat.verify(message.chat);
                    if (error)
                        return "chat." + error;
                }
            }
            if (message.gameInfo != null && message.hasOwnProperty("gameInfo")) {
                if (properties.payload === 1)
                    return "payload: multiple values";
                properties.payload = 1;
                {
                    let error = $root.game.GameInfo.verify(message.gameInfo);
                    if (error)
                        return "gameInfo." + error;
                }
            }
            if (message.kick != null && message.hasOwnProperty("kick")) {
                if (properties.payload === 1)
                    return "payload: multiple values";
                properties.payload = 1;
                {
                    let error = $root.message.Kick.verify(message.kick);
                    if (error)
                        return "kick." + error;
                }
            }
            if (message.error != null && message.hasOwnProperty("error")) {
                if (properties.payload === 1)
                    return "payload: multiple values";
                properties.payload = 1;
                {
                    let error = $root.message.Error.verify(message.error);
                    if (error)
                        return "error." + error;
                }
            }
            if (message.monopoly != null && message.hasOwnProperty("monopoly")) {
                if (properties.payload === 1)
                    return "payload: multiple values";
                properties.payload = 1;
                {
                    let error = $root.game.Monopoly.verify(message.monopoly);
                    if (error)
                        return "monopoly." + error;
                }
            }
            if (message.uno != null && message.hasOwnProperty("uno")) {
                if (properties.payload === 1)
                    return "payload: multiple values";
                properties.payload = 1;
                {
                    let error = $root.game.Uno.verify(message.uno);
                    if (error)
                        return "uno." + error;
                }
            }
            if (message.ludo != null && message.hasOwnProperty("ludo")) {
                if (properties.payload === 1)
                    return "payload: multiple values";
                properties.payload = 1;
                {
                    let error = $root.game.Ludo.verify(message.ludo);
                    if (error)
                        return "ludo." + error;
                }
            }
            if (message.customization != null && message.hasOwnProperty("customization")) {
                if (properties.payload === 1)
                    return "payload: multiple values";
                properties.payload = 1;
                {
                    let error = $root.game.Customization.verify(message.customization);
                    if (error)
                        return "customization." + error;
                }
            }
            return null;
        };

        /**
         * Creates a Message message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof message.Message
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {message.Message} Message
         */
        Message.fromObject = function fromObject(object) {
            if (object instanceof $root.message.Message)
                return object;
            let message = new $root.message.Message();
            if (object.chat != null) {
                if (typeof object.chat !== "object")
                    throw TypeError(".message.Message.chat: object expected");
                message.chat = $root.chat.Chat.fromObject(object.chat);
            }
            if (object.gameInfo != null) {
                if (typeof object.gameInfo !== "object")
                    throw TypeError(".message.Message.gameInfo: object expected");
                message.gameInfo = $root.game.GameInfo.fromObject(object.gameInfo);
            }
            if (object.kick != null) {
                if (typeof object.kick !== "object")
                    throw TypeError(".message.Message.kick: object expected");
                message.kick = $root.message.Kick.fromObject(object.kick);
            }
            if (object.error != null) {
                if (typeof object.error !== "object")
                    throw TypeError(".message.Message.error: object expected");
                message.error = $root.message.Error.fromObject(object.error);
            }
            if (object.monopoly != null) {
                if (typeof object.monopoly !== "object")
                    throw TypeError(".message.Message.monopoly: object expected");
                message.monopoly = $root.game.Monopoly.fromObject(object.monopoly);
            }
            if (object.uno != null) {
                if (typeof object.uno !== "object")
                    throw TypeError(".message.Message.uno: object expected");
                message.uno = $root.game.Uno.fromObject(object.uno);
            }
            if (object.ludo != null) {
                if (typeof object.ludo !== "object")
                    throw TypeError(".message.Message.ludo: object expected");
                message.ludo = $root.game.Ludo.fromObject(object.ludo);
            }
            if (object.customization != null) {
                if (typeof object.customization !== "object")
                    throw TypeError(".message.Message.customization: object expected");
                message.customization = $root.game.Customization.fromObject(object.customization);
            }
            return message;
        };

        /**
         * Creates a plain object from a Message message. Also converts values to other types if specified.
         * @function toObject
         * @memberof message.Message
         * @static
         * @param {message.Message} message Message
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        Message.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (message.chat != null && message.hasOwnProperty("chat")) {
                object.chat = $root.chat.Chat.toObject(message.chat, options);
                if (options.oneofs)
                    object.payload = "chat";
            }
            if (message.gameInfo != null && message.hasOwnProperty("gameInfo")) {
                object.gameInfo = $root.game.GameInfo.toObject(message.gameInfo, options);
                if (options.oneofs)
                    object.payload = "gameInfo";
            }
            if (message.kick != null && message.hasOwnProperty("kick")) {
                object.kick = $root.message.Kick.toObject(message.kick, options);
                if (options.oneofs)
                    object.payload = "kick";
            }
            if (message.error != null && message.hasOwnProperty("error")) {
                object.error = $root.message.Error.toObject(message.error, options);
                if (options.oneofs)
                    object.payload = "error";
            }
            if (message.monopoly != null && message.hasOwnProperty("monopoly")) {
                object.monopoly = $root.game.Monopoly.toObject(message.monopoly, options);
                if (options.oneofs)
                    object.payload = "monopoly";
            }
            if (message.uno != null && message.hasOwnProperty("uno")) {
                object.uno = $root.game.Uno.toObject(message.uno, options);
                if (options.oneofs)
                    object.payload = "uno";
            }
            if (message.ludo != null && message.hasOwnProperty("ludo")) {
                object.ludo = $root.game.Ludo.toObject(message.ludo, options);
                if (options.oneofs)
                    object.payload = "ludo";
            }
            if (message.customization != null && message.hasOwnProperty("customization")) {
                object.customization = $root.game.Customization.toObject(message.customization, options);
                if (options.oneofs)
                    object.payload = "customization";
            }
            return object;
        };

        /**
         * Converts this Message to JSON.
         * @function toJSON
         * @memberof message.Message
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        Message.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for Message
         * @function getTypeUrl
         * @memberof message.Message
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        Message.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/message.Message";
        };

        return Message;
    })();

    return message;
})();

export const user = $root.user = (() => {

    /**
     * Namespace user.
     * @exports user
     * @namespace
     */
    const user = {};

    user.User = (function() {

        /**
         * Properties of a User.
         * @memberof user
         * @interface IUser
         * @property {string|null} [uid] User uid
         * @property {string|null} [name] User name
         */

        /**
         * Constructs a new User.
         * @memberof user
         * @classdesc Represents a User.
         * @implements IUser
         * @constructor
         * @param {user.IUser=} [properties] Properties to set
         */
        function User(properties) {
            if (properties)
                for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                    if (properties[keys[i]] != null)
                        this[keys[i]] = properties[keys[i]];
        }

        /**
         * User uid.
         * @member {string} uid
         * @memberof user.User
         * @instance
         */
        User.prototype.uid = "";

        /**
         * User name.
         * @member {string} name
         * @memberof user.User
         * @instance
         */
        User.prototype.name = "";

        /**
         * Creates a new User instance using the specified properties.
         * @function create
         * @memberof user.User
         * @static
         * @param {user.IUser=} [properties] Properties to set
         * @returns {user.User} User instance
         */
        User.create = function create(properties) {
            return new User(properties);
        };

        /**
         * Encodes the specified User message. Does not implicitly {@link user.User.verify|verify} messages.
         * @function encode
         * @memberof user.User
         * @static
         * @param {user.IUser} message User message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        User.encode = function encode(message, writer) {
            if (!writer)
                writer = $Writer.create();
            if (message.uid != null && Object.hasOwnProperty.call(message, "uid"))
                writer.uint32(/* id 1, wireType 2 =*/10).string(message.uid);
            if (message.name != null && Object.hasOwnProperty.call(message, "name"))
                writer.uint32(/* id 2, wireType 2 =*/18).string(message.name);
            return writer;
        };

        /**
         * Encodes the specified User message, length delimited. Does not implicitly {@link user.User.verify|verify} messages.
         * @function encodeDelimited
         * @memberof user.User
         * @static
         * @param {user.IUser} message User message or plain object to encode
         * @param {$protobuf.Writer} [writer] Writer to encode to
         * @returns {$protobuf.Writer} Writer
         */
        User.encodeDelimited = function encodeDelimited(message, writer) {
            return this.encode(message, writer).ldelim();
        };

        /**
         * Decodes a User message from the specified reader or buffer.
         * @function decode
         * @memberof user.User
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @param {number} [length] Message length if known beforehand
         * @returns {user.User} User
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        User.decode = function decode(reader, length, error) {
            if (!(reader instanceof $Reader))
                reader = $Reader.create(reader);
            let end = length === undefined ? reader.len : reader.pos + length, message = new $root.user.User();
            while (reader.pos < end) {
                let tag = reader.uint32();
                if (tag === error)
                    break;
                switch (tag >>> 3) {
                case 1: {
                        message.uid = reader.string();
                        break;
                    }
                case 2: {
                        message.name = reader.string();
                        break;
                    }
                default:
                    reader.skipType(tag & 7);
                    break;
                }
            }
            return message;
        };

        /**
         * Decodes a User message from the specified reader or buffer, length delimited.
         * @function decodeDelimited
         * @memberof user.User
         * @static
         * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
         * @returns {user.User} User
         * @throws {Error} If the payload is not a reader or valid buffer
         * @throws {$protobuf.util.ProtocolError} If required fields are missing
         */
        User.decodeDelimited = function decodeDelimited(reader) {
            if (!(reader instanceof $Reader))
                reader = new $Reader(reader);
            return this.decode(reader, reader.uint32());
        };

        /**
         * Verifies a User message.
         * @function verify
         * @memberof user.User
         * @static
         * @param {Object.<string,*>} message Plain object to verify
         * @returns {string|null} `null` if valid, otherwise the reason why it is not
         */
        User.verify = function verify(message) {
            if (typeof message !== "object" || message === null)
                return "object expected";
            if (message.uid != null && message.hasOwnProperty("uid"))
                if (!$util.isString(message.uid))
                    return "uid: string expected";
            if (message.name != null && message.hasOwnProperty("name"))
                if (!$util.isString(message.name))
                    return "name: string expected";
            return null;
        };

        /**
         * Creates a User message from a plain object. Also converts values to their respective internal types.
         * @function fromObject
         * @memberof user.User
         * @static
         * @param {Object.<string,*>} object Plain object
         * @returns {user.User} User
         */
        User.fromObject = function fromObject(object) {
            if (object instanceof $root.user.User)
                return object;
            let message = new $root.user.User();
            if (object.uid != null)
                message.uid = String(object.uid);
            if (object.name != null)
                message.name = String(object.name);
            return message;
        };

        /**
         * Creates a plain object from a User message. Also converts values to other types if specified.
         * @function toObject
         * @memberof user.User
         * @static
         * @param {user.User} message User
         * @param {$protobuf.IConversionOptions} [options] Conversion options
         * @returns {Object.<string,*>} Plain object
         */
        User.toObject = function toObject(message, options) {
            if (!options)
                options = {};
            let object = {};
            if (options.defaults) {
                object.uid = "";
                object.name = "";
            }
            if (message.uid != null && message.hasOwnProperty("uid"))
                object.uid = message.uid;
            if (message.name != null && message.hasOwnProperty("name"))
                object.name = message.name;
            return object;
        };

        /**
         * Converts this User to JSON.
         * @function toJSON
         * @memberof user.User
         * @instance
         * @returns {Object.<string,*>} JSON object
         */
        User.prototype.toJSON = function toJSON() {
            return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
        };

        /**
         * Gets the default type url for User
         * @function getTypeUrl
         * @memberof user.User
         * @static
         * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
         * @returns {string} The default type url
         */
        User.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
            if (typeUrlPrefix === undefined) {
                typeUrlPrefix = "type.googleapis.com";
            }
            return typeUrlPrefix + "/user.User";
        };

        return User;
    })();

    return user;
})();

export { $root as default };
