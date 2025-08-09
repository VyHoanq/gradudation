import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../../../../asset/imgs/banner/T.png';

const LogoHeader = () => {
    return (
        <div className="px-2">
            <Link to="/" className="inline-block" itemProp="url">
                <picture>
                    <img
                        src={logo}
                        alt="Tech47"
                        className="h-10 w-auto max-w-[80px] object-contain"
                    />
                </picture>
            </Link>
        </div>
    );
};

export default LogoHeader;
